package com.inningshq.livestream

import android.content.Context
import android.widget.FrameLayout
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext

/**
 * Exposes the native OpenGlView preview container to React Native.
 *
 * React Native suppresses `requestLayout()` propagation for native children
 * added dynamically to a ViewGroup, which can leave `OpenGlView` (SurfaceView)
 * stuck at 0x0 with no valid SurfaceTexture. `PreviewFrameLayout` triggers an
 * explicit measure+layout pass whenever children request layout.
 */
class LiveStreamPreviewManager : SimpleViewManager<FrameLayout>() {
  override fun getName(): String = REACT_CLASS

  override fun createViewInstance(reactContext: ThemedReactContext): FrameLayout {
    val container = PreviewFrameLayout(reactContext)
    LiveStreamEngine.attachPreviewContainer(container)
    return container
  }

  override fun onDropViewInstance(view: FrameLayout) {
    LiveStreamEngine.detachPreviewContainer(view)
    super.onDropViewInstance(view)
  }

  private class PreviewFrameLayout(context: Context) : FrameLayout(context) {
    private val measureAndLayout = Runnable {
      if (width > 0 && height > 0) {
        measure(
          MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
          MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY),
        )
        layout(left, top, right, bottom)
      }
    }

    override fun requestLayout() {
      super.requestLayout()
      removeCallbacks(measureAndLayout)
      post(measureAndLayout)
    }

    override fun onDetachedFromWindow() {
      removeCallbacks(measureAndLayout)
      super.onDetachedFromWindow()
    }
  }

  companion object {
    const val REACT_CLASS = "InningsHQLiveStreamPreview"
  }
}
