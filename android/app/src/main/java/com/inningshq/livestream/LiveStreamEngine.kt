package com.inningshq.livestream

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.view.SurfaceHolder
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import android.widget.FrameLayout
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.pedro.common.ConnectChecker
import com.pedro.encoder.input.gl.render.filters.NoFilterRender
import com.pedro.encoder.input.gl.render.filters.ViewFilterRender
import com.pedro.encoder.input.video.CameraHelper
import com.pedro.encoder.utils.CodecUtil
import com.pedro.encoder.utils.gl.AspectRatioMode
import com.pedro.encoder.utils.gl.TranslateTo
import com.pedro.library.rtmp.RtmpCamera2
import com.pedro.library.util.BitrateAdapter
import com.pedro.library.view.OpenGlView
import java.lang.ref.WeakReference
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Coordinates RootEncoder Camera2 + hardware MediaCodec (H.264/AAC) +
 * transparent WebView overlay via ViewFilterRender (renamed from
 * AndroidViewFilterRender in RootEncoder v2.8.1+).
 *
 * Guarantees deterministic, idempotent releaseAll() teardown order:
 * 1. Stop RTMP socket & flush pending packets
 * 2. Detach & release OpenGL filter and surface textures
 * 3. Stop & release Camera2 and audio recorder
 * 4. Stop WebView loading, clear cache/storage if requested, destroy WebView
 * 5. Stop Foreground Service & unregister thermal monitor
 * 6. Stop telemetry handler callbacks
 */
object LiveStreamEngine : ConnectChecker, SurfaceHolder.Callback {

  interface EventEmitter {
    fun emit(eventName: String, params: WritableMap)
  }

  private val mainHandler = Handler(Looper.getMainLooper())
  private val releasing = AtomicBoolean(false)

  private var appContext: Context? = null
  private var emitterRef: WeakReference<EventEmitter>? = null
  private var previewContainerRef: WeakReference<FrameLayout>? = null

  private var openGlView: OpenGlView? = null
  private var rtmpCamera: RtmpCamera2? = null
  private var overlayWebView: WebView? = null
  private var viewFilter: ViewFilterRender? = null
  private var thermalMonitor: ThermalMonitor? = null
  private var bitrateAdapter: BitrateAdapter? = null
  private var maxConfiguredBitrateBps = 2_800_000
  private var minConfiguredBitrateBps = 1_000_000
  private var thermalCapBps = 2_800_000
  private var enableAbr = true

  private var currentWidth = 1280
  private var currentHeight = 720
  private var currentFps = 30
  private var currentBitrateBps = 2_800_000L
  private var currentNetworkHealth = "good"
  private var isMuted = false
  private var overlayVisible = true
  private var cameraFacing = "back"
  private var currentZoom = 1.0f
  private var droppedFrames = 0L
  private var pendingOverlayUrl: String? = null
  private var pendingAllowedOrigin: String? = null
  private var clearCacheOnStop = true

  private val telemetryRunnable = object : Runnable {
    override fun run() {
      emitTelemetry()
      mainHandler.postDelayed(this, TELEMETRY_INTERVAL_MS)
    }
  }

  fun attachEmitter(context: Context, emitter: EventEmitter) {
    appContext = context.applicationContext
    emitterRef = WeakReference(emitter)
  }

  fun attachPreviewContainer(container: FrameLayout) {
    previewContainerRef = WeakReference(container)
    mainHandler.post {
      container.removeAllViews()
      openGlView?.let { existing ->
        (existing.parent as? ViewGroup)?.removeView(existing)
        container.addView(
          existing,
          FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT,
          ),
        )
      }
      attachOverlayToPreview(container)
    }
  }

  private fun attachOverlayToPreview(container: FrameLayout) {
    val webView = overlayWebView ?: return
    // Attaching the WebView to the live window ensures Chromium/HWUI paints
    // updates for BOTH the local preview AND ViewFilterRender compositing.
    (webView.parent as? ViewGroup)?.removeView(webView)
    container.addView(
      webView,
      FrameLayout.LayoutParams(
        FrameLayout.LayoutParams.MATCH_PARENT,
        FrameLayout.LayoutParams.MATCH_PARENT,
      ),
    )
    webView.visibility = if (overlayVisible) View.VISIBLE else View.INVISIBLE
    webView.bringToFront()
  }

  fun detachPreviewContainer(container: FrameLayout) {
    if (previewContainerRef?.get() === container) {
      previewContainerRef = null
    }
  }

  fun startPreview(
    context: Context,
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
  ) {
    appContext = context.applicationContext
    currentWidth = width
    currentHeight = height
    pendingOverlayUrl = overlayUrl
    pendingAllowedOrigin = allowedOrigin

    mainHandler.post {
      ensureCameraAndView(context.applicationContext)
      setupOverlayWebView(context.applicationContext, overlayUrl, allowedOrigin, width, height)
      startThermalMonitor(context.applicationContext)

      val camera = rtmpCamera
      if (camera != null && !camera.isOnPreview && openGlView?.holder?.surface?.isValid == true) {
        camera.startPreview(CameraHelper.Facing.BACK, width, height)
      }
      emitState("previewing")
      startTelemetryLoop()
    }
  }

  private fun ensureCameraAndView(context: Context) {
    if (rtmpCamera != null && openGlView != null) return

    val glView = OpenGlView(context).apply {
      setAspectRatioMode(AspectRatioMode.Adjust)
      holder.addCallback(this@LiveStreamEngine)
    }
    openGlView = glView

    previewContainerRef?.get()?.let { container ->
      container.removeAllViews()
      container.addView(
        glView,
        FrameLayout.LayoutParams(
          FrameLayout.LayoutParams.MATCH_PARENT,
          FrameLayout.LayoutParams.MATCH_PARENT,
        ),
      )
    }

    rtmpCamera = RtmpCamera2(glView, this).apply {
      // Force hardware MediaCodec H.264 + AAC; never fall back to CPU encoding.
      forceCodecType(CodecUtil.CodecType.HARDWARE, CodecUtil.CodecType.HARDWARE)
    }
  }

  private fun setupOverlayWebView(
    context: Context,
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
  ) {
    // Destroy previous WebView if re-initializing
    if (overlayWebView != null) {
      rtmpCamera?.glInterface?.setFilter(NoFilterRender())
      viewFilter = null
      SandboxedOverlayWebView.destroySafely(overlayWebView, clearCacheAndStorage = false)
      overlayWebView = null
    }

    val webView = SandboxedOverlayWebView.create(context, overlayUrl, allowedOrigin, width, height)
    overlayWebView = webView
    previewContainerRef?.get()?.let { attachOverlayToPreview(it) }

    val filter = ViewFilterRender().apply {
      view = webView
      isHardwareMode = true
      // Cap overlay texture updates to avoid 60fps GPU redraws on static scores.
      targetFps = 4
      setScale(100f, 100f)
      setPosition(TranslateTo.CENTER)
    }
    viewFilter = filter
    if (overlayVisible) {
      rtmpCamera?.glInterface?.setFilter(filter)
    }
  }

  fun startStream(
    context: Context,
    ingestUrl: String,
    streamKey: String,
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
    fps: Int,
    videoBitrateBps: Int,
    minVideoBitrateBps: Int,
    audioBitrateBps: Int,
    audioSampleRateHz: Int,
    keyframeIntervalSec: Int,
    enableAbr: Boolean,
    clearOverlayCache: Boolean,
  ) {
    if (!ingestUrl.lowercase().startsWith("rtmps://")) {
      throw IllegalArgumentException("Only rtmps:// (TLS) ingest endpoints are allowed.")
    }

    appContext = context.applicationContext
    clearCacheOnStop = clearOverlayCache
    currentWidth = width
    currentHeight = height
    currentFps = fps
    currentBitrateBps = videoBitrateBps.toLong()
    maxConfiguredBitrateBps = videoBitrateBps
    minConfiguredBitrateBps = minVideoBitrateBps
    thermalCapBps = videoBitrateBps
    this.enableAbr = enableAbr
    droppedFrames = 0L

    LogRedactor.setActiveSecret(streamKey)

    bitrateAdapter = if (enableAbr) {
      BitrateAdapter { adapted ->
        val capped = adapted.coerceIn(minConfiguredBitrateBps, thermalCapBps)
        mainHandler.post {
          rtmpCamera?.setVideoBitrateOnFly(capped)
          currentBitrateBps = capped.toLong()
        }
      }.apply {
        setMaxBitrate(videoBitrateBps)
      }
    } else {
      null
    }

    mainHandler.post {
      ensureCameraAndView(context.applicationContext)
      if (overlayWebView == null || pendingOverlayUrl != overlayUrl) {
        pendingOverlayUrl = overlayUrl
        pendingAllowedOrigin = allowedOrigin
        setupOverlayWebView(context.applicationContext, overlayUrl, allowedOrigin, width, height)
      }
      startThermalMonitor(context.applicationContext)

      val camera = rtmpCamera ?: return@post
      if (!camera.isStreaming) {
        val rotation = CameraHelper.getCameraOrientation(context)
        val videoPrepared = camera.prepareVideo(
          width,
          height,
          fps,
          videoBitrateBps,
          keyframeIntervalSec,
          rotation,
        )
        val audioPrepared = camera.prepareAudio(audioBitrateBps, audioSampleRateHz, true)
        if (!videoPrepared || !audioPrepared) {
          emitError("ENCODER_INIT_FAILED", "Hardware H.264/AAC encoder could not be initialized.", fatal = true)
          return@post
        }

        LiveStreamService.start(context.applicationContext)
        emitState("connecting")
        val endpoint = "${ingestUrl.trimEnd('/')}/$streamKey"
        LogRedactor.d("Starting RTMPS stream to ${ingestUrl.trimEnd('/')}/****")
        camera.startStream(endpoint)
        startTelemetryLoop()
      }
    }
  }

  fun stopStream() {
    mainHandler.post {
      stopStreamInternal()
      emitState("previewing")
    }
  }

  fun stopStreamFromService() {
    mainHandler.post {
      stopStreamInternal()
      emitState("idle")
    }
  }

  private fun stopStreamInternal() {
    val camera = rtmpCamera
    if (camera?.isStreaming == true) {
      try {
        camera.stopStream()
      } catch (err: Exception) {
        LogRedactor.e("Error stopping RTMP stream", err)
      }
    }
    appContext?.let { LiveStreamService.stop(it) }
    bitrateAdapter = null
    thermalCapBps = maxConfiguredBitrateBps
    LogRedactor.setActiveSecret(null)
  }

  fun switchCamera(): String {
    val camera = rtmpCamera ?: return cameraFacing
    val target = if (cameraFacing == "back") "front" else "back"
    mainHandler.post {
      try {
        camera.switchCamera()
        cameraFacing = target
      } catch (err: Exception) {
        LogRedactor.e("Failed to switch camera", err)
        emitError("CAMERA_SWITCH_FAILED", "Could not switch camera.", fatal = false)
        emitTelemetry()
      }
    }
    return target
  }

  fun setZoom(level: Float): Float {
    val clamped = level.coerceIn(1.0f, 4.0f)
    currentZoom = clamped
    mainHandler.post {
      try {
        rtmpCamera?.setZoom(clamped)
      } catch (_: Exception) {
        // Device camera may not support zoom beyond hardware limits
      }
    }
    return clamped
  }

  fun toggleMute(): Boolean {
    isMuted = !isMuted
    mainHandler.post {
      val camera = rtmpCamera ?: return@post
      if (isMuted) camera.disableAudio() else camera.enableAudio()
    }
    return isMuted
  }

  fun toggleOverlay(visible: Boolean): Boolean {
    overlayVisible = visible
    mainHandler.post {
      val gl = rtmpCamera?.glInterface ?: return@post
      if (visible && viewFilter != null) {
        gl.setFilter(viewFilter!!)
        overlayWebView?.visibility = View.VISIBLE
      } else {
        gl.setFilter(NoFilterRender())
        overlayWebView?.visibility = View.INVISIBLE
      }
    }
    return overlayVisible
  }

  fun reloadOverlay() {
    mainHandler.post {
      // Reloads only the scoreboard WebView without dropping the RTMPS socket.
      val url = pendingOverlayUrl
      val view = overlayWebView
      if (view != null && url != null) {
        LogRedactor.d("Reloading scoreboard overlay without dropping stream")
        view.reload()
      }
    }
  }

  /**
   * Deterministic, idempotent teardown executed in strict order (1 -> 6).
   */
  fun releaseAll(clearOverlayCache: Boolean = clearCacheOnStop) {
    if (!releasing.compareAndSet(false, true)) return
    mainHandler.post {
      try {
        // 1. Stop RTMP socket & flush pending packets
        stopStreamInternal()

        // 2. Detach & release OpenGL filter and surface textures
        try {
          rtmpCamera?.glInterface?.setFilter(NoFilterRender())
        } catch (_: Exception) {}
        viewFilter = null

        // 3. Stop & release Camera2 and audio recorder
        try {
          rtmpCamera?.let { cam ->
            if (cam.isOnPreview) cam.stopPreview()
          }
        } catch (_: Exception) {}
        openGlView?.holder?.removeCallback(this@LiveStreamEngine)
        (openGlView?.parent as? ViewGroup)?.removeView(openGlView)
        openGlView = null
        rtmpCamera = null

        // 4. Stop WebView, clear listeners/cache/storage, destroy
        SandboxedOverlayWebView.destroySafely(overlayWebView, clearOverlayCache)
        overlayWebView = null

        // 5. Stop Foreground Service & unregister thermal monitor
        thermalMonitor?.stop()
        thermalMonitor = null
        appContext?.let { LiveStreamService.stop(it) }

        // 6. Stop telemetry handler callbacks
        mainHandler.removeCallbacks(telemetryRunnable)
        bitrateAdapter = null
        LogRedactor.setActiveSecret(null)
        LogRedactor.d("LiveStreamEngine releaseAll() completed cleanly")
      } finally {
        releasing.set(false)
      }
    }
  }

  private fun startThermalMonitor(context: Context) {
    if (thermalMonitor != null) return
    thermalMonitor = ThermalMonitor(context) { state ->
      applyThermalBitrateCap(state)
      emitTelemetry()
    }.also { it.start() }
  }

  private fun applyThermalBitrateCap(thermalState: String) {
    thermalCapBps = when (thermalState) {
      "critical", "shutdown" -> minConfiguredBitrateBps
      "moderate", "serious" -> minOf(1_800_000, maxConfiguredBitrateBps).coerceAtLeast(minConfiguredBitrateBps)
      else -> maxConfiguredBitrateBps
    }
    if (enableAbr) {
      bitrateAdapter?.setMaxBitrate(thermalCapBps)
      if (currentBitrateBps > thermalCapBps) {
        val next = thermalCapBps
        mainHandler.post {
          rtmpCamera?.setVideoBitrateOnFly(next)
          currentBitrateBps = next.toLong()
        }
      }
    }
  }

  private fun computeNetworkHealth(measuredBps: Long): String {
    if (measuredBps <= 0L) return "offline"
    val ratio = if (thermalCapBps > 0) measuredBps.toDouble() / thermalCapBps.toDouble() else 1.0
    return when {
      ratio >= 0.85 -> "excellent"
      ratio >= 0.65 -> "good"
      ratio >= 0.45 -> "fair"
      else -> "poor"
    }
  }

  private fun startTelemetryLoop() {
    mainHandler.removeCallbacks(telemetryRunnable)
    mainHandler.postDelayed(telemetryRunnable, TELEMETRY_INTERVAL_MS)
  }

  private fun emitState(state: String, reason: String? = null) {
    val map = Arguments.createMap().apply {
      putString("state", state)
      if (reason != null) putString("reason", LogRedactor.redact(reason))
      putDouble("timestampMs", System.currentTimeMillis().toDouble())
    }
    emitterRef?.get()?.emit(EVENT_STATE_CHANGE, map)
  }

  private fun emitError(code: String, message: String, fatal: Boolean) {
    val map = Arguments.createMap().apply {
      putString("code", code)
      putString("message", LogRedactor.redact(message))
      putBoolean("fatal", fatal)
      putDouble("timestampMs", System.currentTimeMillis().toDouble())
    }
    emitterRef?.get()?.emit(EVENT_ERROR, map)
  }

  private fun emitTelemetry() {
    val map = Arguments.createMap().apply {
      putDouble("bitrateBps", currentBitrateBps.toDouble())
      putDouble("targetBitrateBps", thermalCapBps.toDouble())
      putDouble("fps", currentFps.toDouble())
      putDouble("droppedFrames", droppedFrames.toDouble())
      putString("thermalState", thermalMonitor?.currentState ?: "unknown")
      putString("networkHealth", currentNetworkHealth)
      putBoolean("overlayVisible", overlayVisible)
      putBoolean("isMuted", isMuted)
      putString("cameraFacing", cameraFacing)
      putDouble("zoomLevel", currentZoom.toDouble())
      putInt("width", currentWidth)
      putInt("height", currentHeight)
      putDouble("timestampMs", System.currentTimeMillis().toDouble())
    }
    emitterRef?.get()?.emit(EVENT_TELEMETRY, map)
  }

  // --- ConnectChecker ---
  override fun onConnectionStarted(url: String) {
    LogRedactor.d("RTMPS connection started: $url")
  }

  override fun onConnectionSuccess() {
    LogRedactor.d("RTMPS connection established")
    emitState("live")
  }

  override fun onConnectionFailed(reason: String) {
    LogRedactor.e("RTMPS connection failed: $reason")
    emitError("CONNECTION_FAILED", reason, fatal = false)
    emitState("reconnecting", reason)
  }

  override fun onNewBitrate(bitrate: Long) {
    currentBitrateBps = bitrate
    currentNetworkHealth = computeNetworkHealth(bitrate)
    if (enableAbr) {
      bitrateAdapter?.adaptBitrate(bitrate)
    }
  }

  override fun onDisconnect() {
    LogRedactor.d("RTMPS disconnected")
    emitState("previewing")
  }

  override fun onAuthError() {
    LogRedactor.e("RTMPS authentication failed")
    emitError("AUTH_ERROR", "YouTube rejected the stream key. Verify it in Stream Setup.", fatal = true)
  }

  override fun onAuthSuccess() {
    LogRedactor.d("RTMPS auth succeeded")
  }

  // --- SurfaceHolder.Callback ---
  override fun surfaceCreated(holder: SurfaceHolder) {
    val camera = rtmpCamera ?: return
    if (!camera.isOnPreview) {
      camera.startPreview(CameraHelper.Facing.BACK, currentWidth, currentHeight)
    }
  }

  override fun surfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
    // OpenGlView tracks surface dimensions internally in RootEncoder 2.8.x.
  }

  override fun surfaceDestroyed(holder: SurfaceHolder) {
    val camera = rtmpCamera ?: return
    if (camera.isOnPreview && !camera.isStreaming) {
      camera.stopPreview()
    }
  }

  private const val TELEMETRY_INTERVAL_MS = 2_000L
  const val EVENT_STATE_CHANGE = "InningsHQLiveStreamStateChange"
  const val EVENT_TELEMETRY = "InningsHQLiveStreamTelemetry"
  const val EVENT_ERROR = "InningsHQLiveStreamError"
}
