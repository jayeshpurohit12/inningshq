package com.inningshq.livestream

import android.content.Context
import android.media.MediaFormat
import android.os.Handler
import android.os.Looper
import android.view.SurfaceHolder
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import android.widget.FrameLayout
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.inningshq.BuildConfig
import com.pedro.common.ConnectChecker
import com.pedro.encoder.input.gl.render.filters.BlackFilterRender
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
import java.util.concurrent.atomic.AtomicInteger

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
  private val sessionGeneration = AtomicInteger(0)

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
  private var isPaused = false
  private var overlayVisible = true
  private var cameraFacing = "back"
  private var currentZoom = 1.0f
  private var droppedFrames = 0L
  private var pendingOverlayUrl: String? = null
  private var pendingAllowedOrigin: String? = null
  private var clearCacheOnStop = true
  private var glStartRequestedFor: OpenGlView? = null
  private var needsFilterReset = false
  private var isStreamingInBackground = false
  private var pendingGlAction: Runnable? = null
  private var pendingStartStreamOnSurface: (() -> Unit)? = null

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
      container.requestLayout()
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

  private fun currentFacing(): CameraHelper.Facing =
    if (cameraFacing == "front") CameraHelper.Facing.FRONT else CameraHelper.Facing.BACK

  private fun createViewFilter(webView: WebView): ViewFilterRender =
    ViewFilterRender().apply {
      view = webView
      isHardwareMode = true
      // Cap overlay texture updates to avoid 60fps GPU redraws on static scores.
      targetFps = 4
      setScale(100f, 100f)
      setPosition(TranslateTo.CENTER)
    }

  private fun recreateViewFilterIfNeeded() {
    if (!needsFilterReset) return
    val webView = overlayWebView ?: return
    val gl = rtmpCamera?.glInterface ?: return
    needsFilterReset = false
    val previous = viewFilter
    gl.setFilter(NoFilterRender())
    previous?.view = null
    val fresh = createViewFilter(webView)
    viewFilter = fresh
    if (overlayVisible || isPaused) {
      gl.setFilter(fresh)
      overlayWebView?.visibility = View.VISIBLE
    }
  }

  private fun restoreViewFromBackground(camera: RtmpCamera2, glView: OpenGlView) {
    if (!isStreamingInBackground) return
    isStreamingInBackground = false
    try {
      camera.glInterface?.setFilter(NoFilterRender())
      viewFilter?.view = null
      viewFilter = null
      camera.replaceView(glView)
      glStartRequestedFor = glView
      needsFilterReset = true
      runWhenGlReady(glView, onReady = {
        recreateViewFilterIfNeeded()
      })
      LogRedactor.d("Restored live stream from background GL to OpenGlView")
    } catch (err: Exception) {
      LogRedactor.e("Failed to restore live stream preview from background", err)
    }
  }

  fun onHostPause() {
    val action = Runnable {
      val camera = rtmpCamera ?: return@Runnable
      val ctx = appContext ?: return@Runnable
      if (camera.isStreaming && !isStreamingInBackground) {
        try {
          camera.glInterface?.setFilter(NoFilterRender())
          viewFilter?.view = null
          viewFilter = null
          isStreamingInBackground = true
          camera.replaceView(ctx)
          if (overlayVisible || isPaused) {
            overlayWebView?.let { wv ->
              val filter = createViewFilter(wv)
              viewFilter = filter
              camera.glInterface?.setFilter(filter)
            }
          }
          LogRedactor.d("Switched active live stream to headless background GL")
        } catch (err: Exception) {
          LogRedactor.e("Failed to switch stream to background GL", err)
          isStreamingInBackground = false
        }
      }
    }
    if (Looper.myLooper() == Looper.getMainLooper()) action.run() else mainHandler.post(action)
  }

  fun onHostResume() {
    mainHandler.post {
      val camera = rtmpCamera ?: return@post
      val glView = openGlView ?: return@post
      if (glView.holder.surface.isValid) {
        if (isStreamingInBackground) {
          restoreViewFromBackground(camera, glView)
        } else if (!camera.isOnPreview) {
          runWhenGlReady(glView, onReady = {
            try {
              if (!camera.isOnPreview) {
                camera.startPreview(currentFacing(), currentWidth, currentHeight)
              }
            } catch (err: Exception) {
              LogRedactor.e("Failed to restart camera preview on resume", err)
            }
            recreateViewFilterIfNeeded()
          })
        } else if (needsFilterReset) {
          runWhenGlReady(glView, onReady = {
            recreateViewFilterIfNeeded()
          })
        }
      }
      previewContainerRef?.get()?.requestLayout()
    }
  }

  fun startPreview(
    context: Context,
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
  ) {
    val activeGen = sessionGeneration.incrementAndGet()
    appContext = context.applicationContext
    currentWidth = width
    currentHeight = height
    pendingOverlayUrl = overlayUrl
    pendingAllowedOrigin = allowedOrigin

    mainHandler.post {
      if (sessionGeneration.get() != activeGen) return@post
      ensureCameraAndView(context.applicationContext)
      setupOverlayWebView(context.applicationContext, overlayUrl, allowedOrigin, width, height)
      startThermalMonitor(context.applicationContext)

      val camera = rtmpCamera
      if (camera != null && !camera.isOnPreview) {
        val glView = openGlView
        if (glView != null && glView.holder.surface.isValid) {
          runWhenGlReady(glView, onReady = {
            try {
              if (!camera.isOnPreview) {
                camera.startPreview(currentFacing(), width, height)
              }
            } catch (err: Exception) {
              LogRedactor.e("Failed to start camera preview", err)
            }
          })
        }
      }
      emitState("previewing")
      startTelemetryLoop()
    }
  }

  private fun ensureCameraAndView(context: Context) {
    if (rtmpCamera != null && openGlView != null) return

    val glView = OpenGlView(context).apply {
      // Fill full preview width & height edge-to-edge (matches iOS resizeAspectFill).
      setAspectRatioMode(AspectRatioMode.Fill)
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
      attachOverlayToPreview(container)
      container.requestLayout()
    }

    rtmpCamera = RtmpCamera2(glView, this).apply {
      // Strictly enforce hardware H.264 on physical devices for thermal safety.
      // Allow software fallback ONLY in debug builds when no hardware encoder
      // exists (e.g. Android emulator with c2.android.avc.encoder).
      val hasHardwareAvc = CodecUtil.getAllHardwareEncoders(MediaFormat.MIMETYPE_VIDEO_AVC, true).isNotEmpty()
      val videoCodecType = if (hasHardwareAvc || !BuildConfig.DEBUG) {
        CodecUtil.CodecType.HARDWARE
      } else {
        LogRedactor.w("No hardware H.264 encoder found; using software encoder for debug/emulator testing.")
        CodecUtil.CodecType.FIRST_COMPATIBLE_FOUND
      }
      // Most Android devices ship AAC encoding as software (c2.android.aac.encoder).
      forceCodecType(videoCodecType, CodecUtil.CodecType.FIRST_COMPATIBLE_FOUND)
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
      viewFilter?.view = null
      viewFilter = null
      SandboxedOverlayWebView.destroySafely(overlayWebView, clearCacheAndStorage = false)
      overlayWebView = null
    }

    val webView = SandboxedOverlayWebView.create(context, overlayUrl, allowedOrigin, width, height)
    overlayWebView = webView
    previewContainerRef?.get()?.let { attachOverlayToPreview(it) }

    val filter = createViewFilter(webView)
    viewFilter = filter
    needsFilterReset = false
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
      val glView = openGlView ?: return@post
      if (!camera.isStreaming) {
        emitState("connecting")
        val beginBroadcast: () -> Unit = {
          val activeCam = rtmpCamera
          val activeGl = openGlView
          if (activeCam != null && activeGl != null && !activeCam.isStreaming) {
            runWhenGlReady(
              glView = activeGl,
              onReady = {
                if (activeCam.isStreaming) return@runWhenGlReady
                val rotation = CameraHelper.getCameraOrientation(context)
                val videoPrepared = activeCam.prepareVideo(
                  width,
                  height,
                  fps,
                  videoBitrateBps,
                  keyframeIntervalSec,
                  rotation,
                )
                val audioPrepared = activeCam.prepareAudio(audioBitrateBps, audioSampleRateHz, true)
                if (!videoPrepared || !audioPrepared) {
                  val reason = when {
                    !videoPrepared && !audioPrepared -> "Hardware H.264 video and AAC audio encoders could not be initialized."
                    !videoPrepared -> "Hardware H.264 video encoder could not be initialized on this device."
                    else -> "AAC audio encoder could not be initialized on this device."
                  }
                  LogRedactor.e("Encoder init failed (video=$videoPrepared, audio=$audioPrepared)")
                  emitError("ENCODER_INIT_FAILED", reason, fatal = true)
                  return@runWhenGlReady
                }

                try {
                  LiveStreamService.start(context.applicationContext)
                  val endpoint = "${ingestUrl.trimEnd('/')}/$streamKey"
                  LogRedactor.d("Starting RTMPS stream to ${ingestUrl.trimEnd('/')}/****")
                  activeCam.startStream(endpoint)
                  startTelemetryLoop()
                } catch (err: Exception) {
                  LogRedactor.e("Failed to start RTMPS stream", err)
                  LiveStreamService.stop(context.applicationContext)
                  emitError("STREAM_START_FAILED", err.message ?: "Failed to start broadcast.", fatal = false)
                  emitState("error", err.message ?: "Failed to start broadcast.")
                }
              },
              onTimeout = {
                emitError("SURFACE_TIMEOUT", "Camera surface did not initialize in time. Please try again.", fatal = false)
                emitState("previewing")
              },
            )
          }
        }

        if (glView.holder.surface.isValid) {
          beginBroadcast()
        } else {
          // Defer until SurfaceHolder.Callback.surfaceCreated fires so OpenGlView
          // can initialize its EGL SurfaceTexture before prepareGlView() reads it.
          pendingStartStreamOnSurface = beginBroadcast
          previewContainerRef?.get()?.requestLayout()
        }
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
    clearPendingGlCallbacks()
    isPaused = false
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
      if (isMuted || isPaused) camera.disableAudio() else camera.enableAudio()
    }
    return isMuted
  }

  fun setPaused(paused: Boolean): Boolean {
    isPaused = paused
    mainHandler.post {
      val camera = rtmpCamera ?: return@post
      val gl = camera.glInterface
      if (paused) {
        // Keep RTMPS socket & H.264/AAC timestamps alive with silence.
        // Display the full-screen opaque Innings/Match Break overlay over the
        // video stream (ViewFilterRender) so zero camera feed leaks out.
        camera.disableAudio()
        if (viewFilter != null && overlayWebView != null) {
          gl?.setFilter(viewFilter!!)
          overlayWebView?.visibility = View.VISIBLE
          overlayWebView?.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('inningshq:pause',{detail:{paused:true}}));",
            null,
          )
        } else {
          gl?.setFilter(BlackFilterRender())
          overlayWebView?.visibility = View.INVISIBLE
        }
        if (camera.isStreaming) emitState("paused")
      } else {
        overlayWebView?.evaluateJavascript(
          "window.dispatchEvent(new CustomEvent('inningshq:pause',{detail:{paused:false}}));",
          null,
        )
        if (!isMuted) camera.enableAudio()
        if (overlayVisible && viewFilter != null) {
          gl?.setFilter(viewFilter!!)
          overlayWebView?.visibility = View.VISIBLE
        } else {
          gl?.setFilter(NoFilterRender())
          overlayWebView?.visibility = View.INVISIBLE
        }
        emitState(if (camera.isStreaming) "live" else "previewing")
      }
    }
    return isPaused
  }

  fun toggleOverlay(visible: Boolean): Boolean {
    overlayVisible = visible
    mainHandler.post {
      if (isPaused) return@post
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
   * Guarded by `sessionGeneration` so a queued teardown from a previous screen
   * can never wipe out a newer GoLiveScreen session.
   */
  fun releaseAll(clearOverlayCache: Boolean = clearCacheOnStop) {
    val targetGen = sessionGeneration.get()
    if (!releasing.compareAndSet(false, true)) return
    mainHandler.post {
      try {
        if (sessionGeneration.get() != targetGen) return@post
        // 1. Stop RTMP socket & flush pending packets
        stopStreamInternal()

        // 2. Detach & release OpenGL filter and surface textures
        try {
          rtmpCamera?.glInterface?.setFilter(NoFilterRender())
        } catch (_: Exception) {}
        viewFilter?.view = null
        viewFilter = null
        needsFilterReset = false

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
        clearPendingGlCallbacks()
        glStartRequestedFor = null
        isPaused = false
        isStreamingInBackground = false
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

  private fun isGlSurfaceTextureReady(glView: OpenGlView): Boolean =
    try {
      glView.surfaceTexture != null
    } catch (_: Throwable) {
      false
    }

  private fun clearPendingGlCallbacks() {
    pendingGlAction?.let { mainHandler.removeCallbacks(it) }
    pendingGlAction = null
    pendingStartStreamOnSurface = null
  }

  /**
   * Starts OpenGlView's GL thread once the SurfaceHolder is valid and waits
   * briefly (non-blocking) until `MainRender.getSurfaceTexture()` is non-null.
   * Avoids RootEncoder 2.8.x NPE in Camera2Base.prepareGlView().
   */
  private fun runWhenGlReady(
    glView: OpenGlView,
    onReady: () -> Unit,
    onTimeout: (() -> Unit)? = null,
    attemptsLeft: Int = 50,
  ) {
    if (!glView.isRunning && glStartRequestedFor !== glView) {
      glStartRequestedFor = glView
      try {
        glView.start()
      } catch (err: Exception) {
        LogRedactor.e("Failed to start OpenGlView", err)
      }
    }

    if (isGlSurfaceTextureReady(glView)) {
      pendingGlAction = null
      onReady()
      return
    }

    if (attemptsLeft <= 0) {
      pendingGlAction = null
      LogRedactor.e("Timed out waiting for OpenGlView SurfaceTexture")
      onTimeout?.invoke()
      return
    }

    pendingGlAction?.let { mainHandler.removeCallbacks(it) }
    val next = Runnable {
      if (openGlView !== glView) return@Runnable
      runWhenGlReady(glView, onReady, onTimeout, attemptsLeft - 1)
    }
    pendingGlAction = next
    mainHandler.postDelayed(next, GL_READY_POLL_MS)
  }

  // --- SurfaceHolder.Callback ---
  override fun surfaceCreated(holder: SurfaceHolder) {
    val glView = openGlView ?: return
    val pendingStart = pendingStartStreamOnSurface
    if (pendingStart != null) {
      pendingStartStreamOnSurface = null
      mainHandler.post { pendingStart() }
      return
    }
    val camera = rtmpCamera ?: return
    if (isStreamingInBackground) {
      restoreViewFromBackground(camera, glView)
      return
    }
    if (!camera.isOnPreview) {
      runWhenGlReady(glView, onReady = {
        try {
          if (!camera.isOnPreview) {
            camera.startPreview(currentFacing(), currentWidth, currentHeight)
          }
        } catch (err: Exception) {
          LogRedactor.e("Failed to start camera preview on surfaceCreated", err)
        }
        recreateViewFilterIfNeeded()
      })
    } else {
      runWhenGlReady(glView, onReady = {
        recreateViewFilterIfNeeded()
      })
    }
  }

  override fun surfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
    // OpenGlView tracks surface dimensions internally in RootEncoder 2.8.x.
  }

  override fun surfaceDestroyed(holder: SurfaceHolder) {
    clearPendingGlCallbacks()
    glStartRequestedFor = null
    if (isStreamingInBackground) {
      // Camera2 and encoder already moved to headless GlStreamInterface.
      return
    }
    // SurfaceView teardown invalidates the EGLContext; mark ViewFilterRender
    // for recreation so its internal SurfaceTexture is rebuilt on resume.
    needsFilterReset = true
    val camera = rtmpCamera ?: return
    if (camera.isOnPreview && !camera.isStreaming) {
      camera.stopPreview()
    }
  }

  private const val GL_READY_POLL_MS = 40L
  private const val TELEMETRY_INTERVAL_MS = 2_000L
  const val EVENT_STATE_CHANGE = "InningsHQLiveStreamStateChange"
  const val EVENT_TELEMETRY = "InningsHQLiveStreamTelemetry"
  const val EVENT_ERROR = "InningsHQLiveStreamError"
}
