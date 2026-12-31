import Foundation
import UIKit
import WebKit

/// Sandboxed transparent WKWebView restricted strictly to OVERLAY_BASE_URL's
/// exact origin. Exposes zero JS message handlers and clears cached data/cookies
/// on stream teardown when requested.
final class SandboxedOverlayWebView: NSObject, WKNavigationDelegate {
  let webView: WKWebView
  private let allowedOrigin: String

  init(overlayUrl: String, allowedOrigin: String, size: CGSize) {
    self.allowedOrigin = allowedOrigin.trimmingCharacters(in: CharacterSet(charactersIn: "/ ")).lowercased()

    let config = WKWebViewConfiguration()
    config.websiteDataStore = .nonPersistent()
    config.allowsInlineMediaPlayback = true
    config.preferences.javaScriptCanOpenWindowsAutomatically = false
    config.defaultWebpagePreferences.allowsContentJavaScript = true

    let view = WKWebView(frame: CGRect(origin: .zero, size: size), configuration: config)
    view.isOpaque = false
    view.backgroundColor = .clear
    view.clipsToBounds = true
    view.scrollView.isOpaque = false
    view.scrollView.backgroundColor = .clear
    view.scrollView.isScrollEnabled = false
    view.scrollView.bounces = false
    view.scrollView.contentInsetAdjustmentBehavior = .never
    view.scrollView.automaticallyAdjustsScrollIndicatorInsets = false
    view.scrollView.contentInset = .zero
    view.scrollView.scrollIndicatorInsets = .zero
    view.isUserInteractionEnabled = false

    self.webView = view
    super.init()
    view.navigationDelegate = self

    if let url = URL(string: overlayUrl), Self.isOriginAllowed(url, normalizedAllowed: self.allowedOrigin) {
      view.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15))
    } else {
      LogRedactor.warning("Blocked WKWebView overlay URL outside allowed origin")
      view.loadHTMLString("", baseURL: nil)
    }
  }

  func reload() {
    webView.reload()
  }

  func setVisible(_ visible: Bool) {
    webView.isHidden = !visible
  }

  func webView(
    _ webView: WKWebView,
    decidePolicyFor navigationAction: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    guard let url = navigationAction.request.url else {
      decisionHandler(.cancel)
      return
    }
    if url.absoluteString == "about:blank" {
      decisionHandler(.allow)
      return
    }
    if Self.isOriginAllowed(url, normalizedAllowed: allowedOrigin) {
      decisionHandler(.allow)
    } else {
      LogRedactor.warning("Blocked external WKWebView navigation")
      decisionHandler(.cancel)
    }
  }

  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    LogRedactor.warning("WKWebView content process terminated; reloading overlay")
    webView.reload()
  }

  func destroy(clearCache: Bool) {
    webView.stopLoading()
    webView.navigationDelegate = nil
    webView.loadHTMLString("", baseURL: nil)
    if clearCache {
      let dataTypes = WKWebsiteDataStore.allWebsiteDataTypes()
      webView.configuration.websiteDataStore.removeData(ofTypes: dataTypes, modifiedSince: .distantPast) {}
    }
    webView.removeFromSuperview()
  }

  static func isOriginAllowed(_ url: URL, normalizedAllowed: String) -> Bool {
    guard let scheme = url.scheme?.lowercased(), let host = url.host?.lowercased() else {
      return false
    }
    let origin: String
    if let port = url.port {
      origin = "\(scheme)://\(host):\(port)"
    } else {
      origin = "\(scheme)://\(host)"
    }
    return origin == normalizedAllowed
  }
}
