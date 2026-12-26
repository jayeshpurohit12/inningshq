import Foundation
import React
import UIKit

@objc(InningsHQLiveStream)
final class LiveStreamModule: RCTEventEmitter {
  private var hasListeners = false

  override static func requiresMainQueueSetup() -> Bool { true }

  override func supportedEvents() -> [String]! {
    [
      "InningsHQLiveStreamStateChange",
      "InningsHQLiveStreamTelemetry",
      "InningsHQLiveStreamError",
    ]
  }

  override func startObserving() {
    hasListeners = true
    LiveStreamEngine.shared.attachEventHandler { [weak self] name, body in
      guard let self, self.hasListeners else { return }
      self.sendEvent(withName: name, body: body)
    }
  }

  override func stopObserving() {
    hasListeners = false
    LiveStreamEngine.shared.attachEventHandler(nil)
  }

  override func invalidate() {
    LiveStreamEngine.shared.releaseAll(clearOverlayCache: true)
    super.invalidate()
  }

  @objc func startPreview(
    _ overlayUrl: String,
    allowedOrigin: String,
    width: NSNumber,
    height: NSNumber,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    LiveStreamEngine.shared.startPreview(
      overlayUrl: overlayUrl,
      allowedOrigin: allowedOrigin,
      width: width.intValue,
      height: height.intValue
    )
    resolve(true)
  }

  @objc func startStream(
    _ config: NSDictionary,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    do {
      try LiveStreamEngine.shared.startStream(
        ingestUrl: config["ingestUrl"] as? String ?? "",
        streamKey: config["streamKey"] as? String ?? "",
        overlayUrl: config["overlayUrl"] as? String ?? "",
        allowedOrigin: config["allowedOverlayOrigin"] as? String ?? "",
        width: (config["width"] as? NSNumber)?.intValue ?? 1280,
        height: (config["height"] as? NSNumber)?.intValue ?? 720,
        fps: (config["fps"] as? NSNumber)?.intValue ?? 30,
        videoBitrateBps: (config["videoBitrateBps"] as? NSNumber)?.intValue ?? 2_800_000,
        minVideoBitrateBps: (config["minVideoBitrateBps"] as? NSNumber)?.intValue ?? 1_000_000,
        audioBitrateBps: (config["audioBitrateBps"] as? NSNumber)?.intValue ?? 128_000,
        audioSampleRateHz: (config["audioSampleRateHz"] as? NSNumber)?.intValue ?? 44_100,
        keyframeIntervalSec: (config["keyframeIntervalSec"] as? NSNumber)?.intValue ?? 2,
        enableAbr: config["enableAbr"] as? Bool ?? true,
        clearOverlayCache: config["clearOverlayCacheOnStop"] as? Bool ?? true
      )
      resolve(true)
    } catch {
      reject("START_ERROR", LogRedactor.redact(error.localizedDescription), error)
    }
  }

  @objc func stopStream(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    LiveStreamEngine.shared.stopStream()
    resolve(true)
  }

  @objc func switchCamera(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(LiveStreamEngine.shared.switchCamera())
  }

  @objc func setZoom(
    _ level: NSNumber,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(LiveStreamEngine.shared.setZoom(level.doubleValue))
  }

  @objc func toggleMute(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(LiveStreamEngine.shared.toggleMute())
  }

  @objc func setPaused(
    _ paused: Bool,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(LiveStreamEngine.shared.setPaused(paused))
  }

  @objc func toggleOverlay(
    _ visible: Bool,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(LiveStreamEngine.shared.toggleOverlay(visible))
  }

  @objc func reloadOverlay(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    LiveStreamEngine.shared.reloadOverlay()
    resolve(true)
  }

  @objc func setScreenDimmed(
    _ dimmed: Bool,
    dimLevel: NSNumber,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    LiveStreamEngine.shared.setScreenDimmed(dimmed, level: dimLevel.doubleValue)
    resolve(true)
  }

  @objc func releaseAll(
    _ clearOverlayCache: Bool,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    LiveStreamEngine.shared.releaseAll(clearOverlayCache: clearOverlayCache)
    resolve(true)
  }
}
