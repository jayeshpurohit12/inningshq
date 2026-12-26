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
  private var isPaused: Bool = false
  private static let pausedSlate = CIImage(color: CIColor(red: 0.05, green: 0.03, blue: 0.14))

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

  func setPaused(_ paused: Bool) {
    lock.lock()
    isPaused = paused
    lock.unlock()
  }

  func clear() {
    lock.lock()
    cachedOverlay = nil
    isPaused = false
    lock.unlock()
  }

  func apply(to frame: CIImage) -> CIImage {
    lock.lock()
    let paused = isPaused
    let enabled = isEnabled
    let overlay = cachedOverlay
    lock.unlock()

    let extent = frame.extent
    if paused {
      let base = Self.pausedSlate.cropped(to: extent)
      guard let overlay else { return base }
      let scaleX = extent.width / max(1, overlay.extent.width)
      let scaleY = extent.height / max(1, overlay.extent.height)
      let transform = CGAffineTransform(translationX: extent.origin.x, y: extent.origin.y)
        .scaledBy(x: scaleX, y: scaleY)
      return overlay.transformed(by: transform).composited(over: base).cropped(to: extent)
    }
    guard enabled, let overlay else { return frame }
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
