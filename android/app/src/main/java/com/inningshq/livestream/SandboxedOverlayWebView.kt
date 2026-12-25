package com.inningshq.livestream

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.net.Uri
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient

/**
 * Sandboxed transparent WebView for compositing the 16:9 HTML/CSS scoreboard
 * directly onto RootEncoder's OpenGL pipeline without chroma key.
 *
 * Security hardening:
 * - Strictly locked to OVERLAY_BASE_URL's exact origin (external navigation blocked)
 * - Disables file access, content access, universal file access, mixed content
 * - Exposes ZERO @JavascriptInterface bridges
 * - Clears cache/cookies/WebStorage on teardown when configured
 */
object SandboxedOverlayWebView {

  @SuppressLint("SetJavaScriptEnabled")
  fun create(
    context: Context,
    overlayUrl: String,
    allowedOrigin: String,
    width: Int,
    height: Int,
  ): WebView {
    val webView = WebView(context).apply {
      setBackgroundColor(Color.TRANSPARENT)
      setLayerType(View.LAYER_TYPE_HARDWARE, null)
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
      isFocusable = false
      isClickable = false
      measure(
        View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
        View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY),
      )
      layout(0, 0, width, height)
    }

    webView.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      databaseEnabled = false
      allowFileAccess = false
      allowContentAccess = false
      @Suppress("DEPRECATION")
      allowFileAccessFromFileURLs = false
      @Suppress("DEPRECATION")
      allowUniversalAccessFromFileURLs = false
      mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
      mediaPlaybackRequiresUserGesture = true
      cacheMode = WebSettings.LOAD_DEFAULT
      setSupportZoom(false)
      builtInZoomControls = false
      displayZoomControls = false
      loadWithOverviewMode = true
      useWideViewPort = true
    }

    val normalizedAllowed = allowedOrigin.trim().trimEnd('/').lowercase()
    webView.webViewClient = object : WebViewClient() {
      override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
        val target = request?.url ?: return true
        return !isOriginAllowed(target, normalizedAllowed)
      }

      @Suppress("DEPRECATION")
      override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
        val target = url?.let { Uri.parse(it) } ?: return true
        return !isOriginAllowed(target, normalizedAllowed)
      }

      override fun onPageFinished(view: WebView?, url: String?) {
        super.onPageFinished(view, url)
        view?.setBackgroundColor(Color.TRANSPARENT)
        // Throttle CSS animation pressure slightly and signal initial frame readiness
        view?.evaluateJavascript(
          "(function(){if(document.body){document.body.style.background='transparent';}})();",
          null,
        )
      }
    }

    if (isOriginAllowed(Uri.parse(overlayUrl), normalizedAllowed)) {
      webView.loadUrl(overlayUrl)
    } else {
      LogRedactor.w("Blocked overlay URL outside allowed origin")
      webView.loadUrl("about:blank")
    }

    return webView
  }

  fun isOriginAllowed(uri: Uri, normalizedAllowedOrigin: String): Boolean {
    val scheme = uri.scheme?.lowercase() ?: return false
    val host = uri.host?.lowercase() ?: return false
    val port = uri.port
    val origin = if (port > 0) "$scheme://$host:$port" else "$scheme://$host"
    return origin == normalizedAllowedOrigin
  }

  fun destroySafely(webView: WebView?, clearCacheAndStorage: Boolean) {
    if (webView == null) return
    try {
      webView.stopLoading()
      webView.onPause()
      webView.evaluateJavascript(
        "(function(){try{window.onbeforeunload=null;}catch(e){}})();",
        null,
      )
      webView.loadUrl("about:blank")
      if (clearCacheAndStorage) {
        webView.clearCache(true)
        webView.clearHistory()
        webView.clearFormData()
        WebStorage.getInstance().deleteAllData()
        CookieManager.getInstance().removeAllCookies(null)
        CookieManager.getInstance().flush()
      }
      (webView.parent as? android.view.ViewGroup)?.removeView(webView)
      webView.removeAllViews()
      webView.destroy()
    } catch (err: Exception) {
      LogRedactor.e("WebView teardown warning", err)
    }
  }
}
