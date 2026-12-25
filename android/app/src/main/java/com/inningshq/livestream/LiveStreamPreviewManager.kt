package com.inningshq.livestream

import android.widget.FrameLayout
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext

/**
 * Exposes the native OpenGlView preview container to React Native.
 */
class LiveStreamPreviewManager : SimpleViewManager<FrameLayout>() {
  override fun getName(): String = REACT_CLASS

  override fun createViewInstance(reactContext: ThemedReactContext): FrameLayout {
    val container = FrameLayout(reactContext)
    LiveStreamEngine.attachPreviewContainer(container)
    return container
  }

  override fun onDropViewInstance(view: FrameLayout) {
    LiveStreamEngine.detachPreviewContainer(view)
    super.onDropViewInstance(view)
  }

  companion object {
    const val REACT_CLASS = "InningsHQLiveStreamPreview"
  }
}
