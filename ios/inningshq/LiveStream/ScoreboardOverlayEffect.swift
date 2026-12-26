import CoreImage
import Foundation
#if canImport(HaishinKit)
import HaishinKit
#endif

/// Composites a cached transparent CIImage snapshot of the WKWebView scoreboard
/// directly onto the hardware VideoToolbox pipeline.
///
/// Thermal optimization: updates the cached snapshot at most once per ~500 ms
/// (2 Hz) instead of forcing 60fps full-screen WebView texture redraws when the
/// cricket score hasn't changed.
final class ScoreboardOverlayEffect: @unchecked Sendable {
  private let lock = NSLock()
  private var cachedOverlay: CIImage?
  private var isEnabled: Bool = true

  func updateSnapshot(_ image: CIImage?) {
    lock.lock()
    cachedOverlay = image
    lock.unlock()
  }

  func setEnabled(_ enabled: Bool) {
    lock.lock()
    isEnabled = enabled
    lock.unlock()
  }

  func clear() {
    lock.lock()
    cachedOverlay = nil
    lock.unlock()
  }

  func apply(to frame: CIImage) -> CIImage {
    lock.lock()
    let enabled = isEnabled
    let overlay = cachedOverlay
    lock.unlock()

    guard enabled, let overlay else { return frame }
    let extent = frame.extent
    let scaleX = extent.width / max(1, overlay.extent.width)
    let scaleY = extent.height / max(1, overlay.extent.height)
    let transform = CGAffineTransform(translationX: extent.origin.x, y: extent.origin.y)
      .scaledBy(x: scaleX, y: scaleY)
    let scaled = overlay.transformed(by: transform)
    return scaled.composited(over: frame).cropped(to: extent)
  }
}

#if canImport(HaishinKit)
final class HaishinKitScoreboardEffect: VideoEffect {
  private let backing: ScoreboardOverlayEffect

  init(backing: ScoreboardOverlayEffect) {
    self.backing = backing
  }

  func execute(_ image: CIImage) -> CIImage {
    backing.apply(to: image)
  }
}
#endif
