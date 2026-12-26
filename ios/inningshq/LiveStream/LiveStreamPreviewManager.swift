import Foundation
import React
import UIKit

@objc(InningsHQLiveStreamPreviewManager)
final class LiveStreamPreviewManager: RCTViewManager {
  override static func requiresMainQueueSetup() -> Bool { true }

  override func view() -> UIView! {
    let container = LiveStreamPreviewContainerView()
    container.backgroundColor = .black
    return container
  }
}

final class LiveStreamPreviewContainerView: UIView {
  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil {
      LiveStreamEngine.shared.attachPreviewContainer(self)
    } else {
      LiveStreamEngine.shared.detachPreviewContainer(self)
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    for subview in subviews {
      subview.frame = bounds
    }
  }
}
