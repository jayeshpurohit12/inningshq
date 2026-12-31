package com.inningshq.livestream

import android.view.WindowManager
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * React Native bridge module for watermark-free YouTube Live streaming.
 */
class LiveStreamModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext),
  LiveStreamEngine.EventEmitter,
  LifecycleEventListener {

  private var previousBrightness: Float = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE

  init {
    LiveStreamEngine.attachEmitter(reactContext, this)
    reactContext.addLifecycleEventListener(this)
  }

  override fun getName(): String = MODULE_NAME

  override fun emit(eventName: String, params: WritableMap) {
    if (!reactContext.hasActiveReactInstance()) return
    reactContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(eventName, params)
  }

  @ReactMethod
  fun addListener(eventName: String) {
    // Required for React Native NativeEventEmitter
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Required for React Native NativeEventEmitter
  }

  @ReactMethod
  fun startPreview(
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
    promise: Promise,
  ) {
    try {
      LiveStreamEngine.startPreview(reactContext, overlayUrl, allowedOrigin, width, height)
      promise.resolve(true)
    } catch (err: Exception) {
      promise.reject("PREVIEW_ERROR", LogRedactor.redact(err.message ?: "Preview failed"), err)
    }
  }

  @ReactMethod
  fun startStream(config: ReadableMap, promise: Promise) {
    try {
      val ingestUrl = config.getString("ingestUrl") ?: ""
      val streamKey = config.getString("streamKey") ?: ""
      val overlayUrl = config.getString("overlayUrl") ?: ""
      val allowedOrigin = config.getString("allowedOverlayOrigin") ?: ""
      val width = config.getInt("width")
      val height = config.getInt("height")
      val fps = config.getInt("fps")
      val videoBitrateBps = config.getInt("videoBitrateBps")
      val minVideoBitrateBps = config.getInt("minVideoBitrateBps")
      val audioBitrateBps = config.getInt("audioBitrateBps")
      val audioSampleRateHz = config.getInt("audioSampleRateHz")
      val keyframeIntervalSec = config.getInt("keyframeIntervalSec")
      val enableAbr = if (config.hasKey("enableAbr")) config.getBoolean("enableAbr") else true
      val clearOverlayCache = if (config.hasKey("clearOverlayCacheOnStop")) {
        config.getBoolean("clearOverlayCacheOnStop")
      } else {
        true
      }

      LiveStreamEngine.startStream(
        context = reactContext,
        ingestUrl = ingestUrl,
        streamKey = streamKey,
        overlayUrl = overlayUrl,
        allowedOrigin = allowedOrigin,
        width = width,
        height = height,
        fps = fps,
        videoBitrateBps = videoBitrateBps,
        minVideoBitrateBps = minVideoBitrateBps,
        audioBitrateBps = audioBitrateBps,
        audioSampleRateHz = audioSampleRateHz,
        keyframeIntervalSec = keyframeIntervalSec,
        enableAbr = enableAbr,
        clearOverlayCache = clearOverlayCache,
      )
      promise.resolve(true)
    } catch (err: Exception) {
      promise.reject("START_ERROR", LogRedactor.redact(err.message ?: "Start stream failed"))
    }
  }

  @ReactMethod
  fun stopStream(promise: Promise) {
    LiveStreamEngine.stopStream()
    promise.resolve(true)
  }

  @ReactMethod
  fun switchCamera(promise: Promise) {
    promise.resolve(LiveStreamEngine.switchCamera())
  }

  @ReactMethod
  fun setZoom(level: Double, promise: Promise) {
    promise.resolve(LiveStreamEngine.setZoom(level.toFloat()).toDouble())
  }

  @ReactMethod
  fun toggleMute(promise: Promise) {
    promise.resolve(LiveStreamEngine.toggleMute())
  }

  @ReactMethod
  fun setPaused(paused: Boolean, promise: Promise) {
    promise.resolve(LiveStreamEngine.setPaused(paused))
  }

  @ReactMethod
  fun toggleOverlay(visible: Boolean, promise: Promise) {
    promise.resolve(LiveStreamEngine.toggleOverlay(visible))
  }

  @ReactMethod
  fun reloadOverlay(promise: Promise) {
    LiveStreamEngine.reloadOverlay()
    promise.resolve(true)
  }

  @ReactMethod
  fun setScreenDimmed(dimmed: Boolean, dimLevel: Double, promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.resolve(false)
      return
    }
    activity.runOnUiThread {
      val params = activity.window.attributes
      if (dimmed) {
        previousBrightness = params.screenBrightness
        params.screenBrightness = dimLevel.toFloat().coerceIn(0.02f, 1.0f)
      } else {
        params.screenBrightness = previousBrightness
      }
      activity.window.attributes = params
      promise.resolve(true)
    }
  }

  @ReactMethod
  fun releaseAll(clearOverlayCache: Boolean, promise: Promise) {
    LiveStreamEngine.releaseAll(clearOverlayCache)
    promise.resolve(true)
  }

  override fun onHostResume() {
    LiveStreamEngine.onHostResume()
  }
  override fun onHostPause() {
    LiveStreamEngine.onHostPause()
  }

  override fun onHostDestroy() {
    LiveStreamEngine.releaseAll(clearOverlayCache = true)
    reactContext.removeLifecycleEventListener(this)
  }

  companion object {
    const val MODULE_NAME = "InningsHQLiveStream"
  }
}
