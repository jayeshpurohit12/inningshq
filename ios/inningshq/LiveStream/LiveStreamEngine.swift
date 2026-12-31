import AVFoundation
import CoreImage
import Foundation
import UIKit
import WebKit
#if canImport(HaishinKit)
import HaishinKit
import VideoToolbox
#endif

/// Coordinates HaishinKit 2.x (MediaMixer + RTMPConnection + RTMPStream + VideoToolbox)
/// with a sandboxed transparent WKWebView scoreboard overlay.
///
/// Guarantees deterministic, idempotent releaseAll() teardown order:
/// 1. Close RTMP stream & socket
/// 2. Detach & clear VideoEffect / cached CIImage overlay textures
/// 3. Stop AVCaptureSession (MediaMixer) & release audio session
/// 4. Stop & destroy WKWebView (clear cache/storage if requested)
/// 5. Stop thermal observer & restore screen brightness
/// 6. Stop telemetry timer
final class LiveStreamEngine {
  static let shared = LiveStreamEngine()

  typealias EventHandler = (_ name: String, _ body: [String: Any]) -> Void
  private var eventHandler: EventHandler?

  private var overlayWrapper: SandboxedOverlayWebView?
  private let overlayEffect = ScoreboardOverlayEffect()
  private var thermalMonitor: ThermalMonitor?
  private var abrController: AbrController?

  private var telemetryTimer: Timer?
  private var snapshotTimer: Timer?
  private var orientationObserver: NSObjectProtocol?
  private var lifecycleObservers: [NSObjectProtocol] = []
  private let generationLock = NSLock()
  private var sessionGeneration: Int = 0
  private var isStreaming = false

  private func nextGeneration() -> Int {
    generationLock.lock()
    defer { generationLock.unlock() }
    sessionGeneration += 1
    return sessionGeneration
  }

  private func currentGeneration() -> Int {
    generationLock.lock()
    defer { generationLock.unlock() }
    return sessionGeneration
  }
  private var isPaused = false
  private var releasing = false
  private var isMuted = false
  private var overlayVisible = true
  private var cameraFacing = "back"
  private var currentZoom: CGFloat = 1.0
  private var currentWidth = 1280
  private var currentHeight = 720
  private var currentFps = 30
  private var currentBitrateBps = 2_800_000
  private var currentNetworkHealth = "good"
  private var previousBrightness: CGFloat?
  private var clearCacheOnStop = true

  private weak var previewContainer: UIView?

  #if canImport(HaishinKit)
  private var mixer: MediaMixer?
  private var rtmpConnection: RTMPConnection?
  private var rtmpStream: RTMPStream?
  private var hkView: MTHKView?
  private var effectNode: HaishinKitScoreboardEffect?
  private var pipelineReadyTask: Task<Void, Never>?
  #endif

  private init() {}

  func attachEventHandler(_ handler: EventHandler?) {
    eventHandler = handler
  }

  func attachPreviewContainer(_ container: UIView) {
    previewContainer = container
    #if canImport(HaishinKit)
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      if let view = self.hkView {
        view.removeFromSuperview()
        view.frame = container.bounds
        view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        container.addSubview(view)
      }
      self.attachOverlayToPreview(container)
    }
    #endif
  }

  private func attachOverlayToPreview(_ container: UIView) {
    guard let webView = overlayWrapper?.webView else { return }
    // WKWebView MUST be mounted in the live view hierarchy so preview shows
    // the scoreboard AND takeSnapshot() captures real rendered pixels.
    if webView.superview !== container {
      webView.removeFromSuperview()
      webView.frame = container.bounds
      webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
      webView.isUserInteractionEnabled = false
      container.addSubview(webView)
    }
    container.bringSubviewToFront(webView)
  }

  func detachPreviewContainer(_ container: UIView) {
    if previewContainer === container {
      previewContainer = nil
    }
  }

  func startPreview(overlayUrl: String, allowedOrigin: String, width: Int, height: Int) {
    currentWidth = width
    currentHeight = height
    let activeGen = nextGeneration()

    DispatchQueue.main.async { [weak self] in
      guard let self, self.currentGeneration() == activeGen else { return }
      self.setupOverlay(overlayUrl: overlayUrl, allowedOrigin: allowedOrigin, size: CGSize(width: width, height: height))
      self.startThermalMonitor()
      self.startLifecycleObservers()
      self.startSnapshotLoop()
      self.startTelemetryLoop()

      #if canImport(HaishinKit)
      self.ensureHaishinKitPipeline()
      if let activeMixer = self.mixer {
        Task {
          await activeMixer.startRunning()
        }
      }
      #else
      LogRedactor.warning("HaishinKit pod not installed. Run `cd ios && pod install`.")
      #endif
      self.emitState("previewing")
    }
  }

  func startStream(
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
    enableAbr: Bool,
    clearOverlayCache: Bool
  ) throws {
    guard ingestUrl.lowercased().hasPrefix("rtmps://") else {
      throw NSError(
        domain: "InningsHQLiveStream",
        code: 400,
        userInfo: [NSLocalizedDescriptionKey: "Only rtmps:// (TLS) ingest endpoints are allowed."]
      )
    }

    currentWidth = width
    currentHeight = height
    currentFps = fps
    currentBitrateBps = videoBitrateBps
    clearCacheOnStop = clearOverlayCache
    LogRedactor.setActiveSecret(streamKey)

    if enableAbr {
      abrController = AbrController(
        maxBitrateBps: videoBitrateBps,
        minBitrateBps: minVideoBitrateBps
      ) { [weak self] nextBitrate in
        self?.applyVideoBitrate(nextBitrate)
      }
    } else {
      abrController = nil
    }

    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      if self.overlayWrapper == nil {
        self.setupOverlay(overlayUrl: overlayUrl, allowedOrigin: allowedOrigin, size: CGSize(width: width, height: height))
      }
      self.startThermalMonitor()
      self.startLifecycleObservers()
      self.startSnapshotLoop()
      self.startTelemetryLoop()
      self.emitState("connecting")

      #if canImport(HaishinKit)
      self.ensureHaishinKitPipeline()
      guard let conn = self.rtmpConnection,
            let stream = self.rtmpStream,
            let activeMixer = self.mixer else { return }
      let readyTask = self.pipelineReadyTask
      let keyframe = Int32(max(1, keyframeIntervalSec))
      Task {
        do {
          // Wait for camera/mic/output attachment and ensure capture is running
          // before publishing frames to YouTube RTMPS.
          await readyTask?.value
          await activeMixer.startRunning()

          let videoSettings = VideoCodecSettings(
            videoSize: .init(width: width, height: height),
            bitRate: videoBitrateBps,
            profileLevel: kVTProfileLevel_H264_Main_AutoLevel as String,
            scalingMode: .trim,
            bitRateMode: .average,
            maxKeyFrameIntervalDuration: keyframe,
            allowFrameReordering: false,
            isHardwareEncoderEnabled: true
          )
          await stream.setVideoSettings(videoSettings)

          let audioSettings = AudioCodecSettings(bitRate: audioBitrateBps)
          await stream.setAudioSettings(audioSettings)

          LogRedactor.debug("Connecting RTMPS to \(ingestUrl)/****")
          _ = try await conn.connect(ingestUrl)
          _ = try await stream.publish(streamKey)
          self.isStreaming = true
          self.emitState("live")
        } catch {
          LogRedactor.error("RTMPS start failed: \(error.localizedDescription)")
          self.emitError(code: "CONNECTION_FAILED", message: error.localizedDescription, fatal: false)
          self.emitState("error", reason: error.localizedDescription)
        }
      }
      #else
      self.emitError(
        code: "HAISHINKIT_MISSING",
        message: "HaishinKit pod is not installed. Run `cd ios && pod install` and rebuild.",
        fatal: true
      )
      #endif
    }
  }

  func stopStream() {
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      self.stopStreamInternal()
      self.emitState("previewing")
    }
  }

  private func stopStreamInternal() {
    isStreaming = false
    isPaused = false
    overlayEffect.setPaused(false)
    #if canImport(HaishinKit)
    let stream = rtmpStream
    let conn = rtmpConnection
    Task {
      _ = try? await stream?.close()
      try? await conn?.close()
    }
    #endif
    abrController?.reset()
    LogRedactor.setActiveSecret(nil)
  }

  func switchCamera() -> String {
    cameraFacing = (cameraFacing == "back") ? "front" : "back"
    #if canImport(HaishinKit)
    let position: AVCaptureDevice.Position = (cameraFacing == "back") ? .back : .front
    guard let activeMixer = mixer else { return cameraFacing }
    Task {
      let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: position)
      try? await activeMixer.attachVideo(device, track: 0)
    }
    #endif
    return cameraFacing
  }

  func setZoom(_ level: Double) -> Double {
    let clamped = max(1.0, min(4.0, level))
    currentZoom = CGFloat(clamped)
    #if canImport(HaishinKit)
    guard let activeMixer = mixer else { return clamped }
    let desiredZoom = currentZoom
    Task {
      try? await activeMixer.configuration(video: 0) { unit in
        guard let device = unit.device else { return }
        try device.lockForConfiguration()
        defer { device.unlockForConfiguration() }
        let maxZoom = min(device.activeFormat.videoMaxZoomFactor, 4.0)
        device.videoZoomFactor = max(1.0, min(desiredZoom, maxZoom))
      }
    }
    #endif
    return clamped
  }

  func toggleMute() -> Bool {
    isMuted.toggle()
    #if canImport(HaishinKit)
    guard let activeMixer = mixer else { return isMuted }
    let effectiveMute = isMuted || isPaused
    Task {
      var settings = await activeMixer.audioMixerSettings
      settings.isMuted = effectiveMute
      await activeMixer.setAudioMixerSettings(settings)
    }
    #endif
    return isMuted
  }

  func setPaused(_ paused: Bool) -> Bool {
    isPaused = paused
    overlayEffect.setPaused(paused)
    #if canImport(HaishinKit)
    if let activeMixer = mixer {
      let effectiveMute = paused ? true : isMuted
      Task {
        var settings = await activeMixer.audioMixerSettings
        settings.isMuted = effectiveMute
        await activeMixer.setAudioMixerSettings(settings)
      }
    }
    #endif
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      let js = "window.dispatchEvent(new CustomEvent('inningshq:pause',{detail:{paused:\(paused ? "true" : "false")}}));"
      self.overlayWrapper?.webView.evaluateJavaScript(js, completionHandler: nil)
      // Keep the opaque Break Overlay visible while paused so both preview and
      // YouTube stream show the Innings/Match Break graphic.
      self.overlayWrapper?.setVisible(paused ? true : self.overlayVisible)
      if paused {
        if self.isStreaming { self.emitState("paused") }
      } else {
        self.emitState(self.isStreaming ? "live" : "previewing")
      }
    }
    return isPaused
  }

  func toggleOverlay(_ visible: Bool) -> Bool {
    overlayVisible = visible
    overlayEffect.setEnabled(visible)
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      self.overlayWrapper?.setVisible(self.isPaused ? true : visible)
    }
    return overlayVisible
  }

  func reloadOverlay() {
    DispatchQueue.main.async { [weak self] in
      LogRedactor.debug("Reloading WKWebView overlay without dropping stream")
      self?.overlayWrapper?.reload()
    }
  }

  func setScreenDimmed(_ dimmed: Bool, level: Double) {
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      if dimmed {
        if self.previousBrightness == nil {
          self.previousBrightness = UIScreen.main.brightness
        }
        UIScreen.main.brightness = CGFloat(max(0.02, min(1.0, level)))
      } else if let prev = self.previousBrightness {
        UIScreen.main.brightness = prev
        self.previousBrightness = nil
      }
    }
  }

  /// Deterministic, idempotent teardown executed in strict order (1 -> 6).
  /// Guarded by `sessionGeneration` so a queued teardown from a previous screen
  /// can never destroy a newer GoLiveScreen session.
  func releaseAll(clearOverlayCache: Bool? = nil) {
    let targetGen = currentGeneration()
    guard !releasing else { return }
    releasing = true
    let shouldClear = clearOverlayCache ?? clearCacheOnStop

    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      defer { self.releasing = false }
      guard self.currentGeneration() == targetGen else { return }

      // 1. Stop RTMP stream & socket
      self.stopStreamInternal()

      // 2. Detach & clear VideoEffect and cached overlay textures
      self.overlayEffect.clear()
      #if canImport(HaishinKit)
      let activeMixer = self.mixer
      if let node = self.effectNode, let activeMixer {
        Task { @ScreenActor in
          _ = activeMixer.screen.unregisterVideoEffect(node)
        }
      }
      self.effectNode = nil

      // 3. Stop AVCaptureSession (MediaMixer) & detach preview
      if let activeMixer {
        Task {
          await activeMixer.stopRunning()
        }
      }
      self.hkView?.removeFromSuperview()
      self.hkView = nil
      self.pipelineReadyTask = nil
      self.rtmpStream = nil
      self.rtmpConnection = nil
      self.mixer = nil
      #endif

      // 4. Stop & destroy WKWebView (clear cache/storage if requested)
      self.snapshotTimer?.invalidate()
      self.snapshotTimer = nil
      self.overlayWrapper?.destroy(clearCache: shouldClear)
      self.overlayWrapper = nil

      // 5. Stop thermal, lifecycle & orientation observers, restore screen brightness
      self.thermalMonitor?.stop()
      self.thermalMonitor = nil
      self.stopLifecycleObservers()
      if let obs = self.orientationObserver {
        NotificationCenter.default.removeObserver(obs)
        self.orientationObserver = nil
      }
      if let prev = self.previousBrightness {
        UIScreen.main.brightness = prev
        self.previousBrightness = nil
      }

      // 6. Stop telemetry timer
      self.telemetryTimer?.invalidate()
      self.telemetryTimer = nil
      self.abrController = nil
      LogRedactor.setActiveSecret(nil)
      LogRedactor.debug("iOS LiveStreamEngine releaseAll() completed cleanly")
    }
  }

  #if canImport(HaishinKit)
  private func ensureHaishinKitPipeline() {
    guard mixer == nil else { return }
    let session = AVAudioSession.sharedInstance()
    try? session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetooth])
    try? session.setActive(true)

    let newMixer = MediaMixer()
    let connection = RTMPConnection()
    let stream = RTMPStream(connection: connection)
    let preview = MTHKView(frame: previewContainer?.bounds ?? .zero)
    preview.videoGravity = .resizeAspectFill
    preview.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    if let container = previewContainer {
      container.addSubview(preview)
      attachOverlayToPreview(container)
    }

    let fx = HaishinKitScoreboardEffect(backing: overlayEffect)
    self.mixer = newMixer
    self.rtmpConnection = connection
    self.rtmpStream = stream
    self.hkView = preview
    self.effectNode = fx

    let initialOrientation = currentVideoOrientation()
    self.pipelineReadyTask = Task {
      await newMixer.setVideoOrientation(initialOrientation)
      await newMixer.addOutput(stream)
      await newMixer.addOutput(preview)
      if let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) {
        try? await newMixer.attachVideo(camera, track: 0)
      }
      if let mic = AVCaptureDevice.default(for: .audio) {
        try? await newMixer.attachAudio(mic, track: 0)
      }
    }
    startOrientationObserver()
    Task { @ScreenActor in
      _ = newMixer.screen.registerVideoEffect(fx)
    }
  }

  private func currentVideoOrientation() -> AVCaptureVideoOrientation {
    let sceneOrientation = (previewContainer?.window?.windowScene
      ?? UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)?.interfaceOrientation
    if let sceneOrientation, let mapped = DeviceUtil.videoOrientation(by: sceneOrientation),
       mapped == .landscapeLeft || mapped == .landscapeRight {
      return mapped
    }
    return .landscapeRight
  }

  private func startOrientationObserver() {
    guard orientationObserver == nil else { return }
    orientationObserver = NotificationCenter.default.addObserver(
      forName: UIDevice.orientationDidChangeNotification,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      guard let self, let activeMixer = self.mixer else { return }
      let next = self.currentVideoOrientation()
      Task {
        await activeMixer.setVideoOrientation(next)
      }
    }
  }
  #endif

  private func setupOverlay(overlayUrl: String, allowedOrigin: String, size: CGSize) {
    overlayWrapper?.destroy(clearCache: false)
    let containerSize = previewContainer?.bounds.size
    let validSize: CGSize
    if let containerSize, containerSize.width > 0, containerSize.height > 0 {
      validSize = containerSize
    } else {
      validSize = size
    }
    overlayWrapper = SandboxedOverlayWebView(
      overlayUrl: overlayUrl,
      allowedOrigin: allowedOrigin,
      size: validSize
    )
    overlayWrapper?.setVisible(overlayVisible)
    if let container = previewContainer {
      attachOverlayToPreview(container)
    }
  }

  private func startLifecycleObservers() {
    guard lifecycleObservers.isEmpty else { return }
    let bgHandler: (Notification) -> Void = { [weak self] _ in
      guard let self else { return }
      self.snapshotTimer?.invalidate()
      self.snapshotTimer = nil
    }
    let resumeHandler: (Notification) -> Void = { [weak self] _ in
      guard let self, !self.releasing else { return }
      self.startSnapshotLoop()
      #if canImport(HaishinKit)
      let session = AVAudioSession.sharedInstance()
      try? session.setActive(true)
      self.previewContainer?.setNeedsLayout()
      self.hkView?.setNeedsLayout()
      guard let activeMixer = self.mixer else { return }
      let nextOrientation = self.currentVideoOrientation()
      Task {
        await activeMixer.setVideoOrientation(nextOrientation)
        await activeMixer.startRunning()
      }
      #endif
    }
    let center = NotificationCenter.default
    lifecycleObservers = [
      center.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main, using: bgHandler),
      center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main, using: resumeHandler),
      center.addObserver(forName: AVCaptureSession.interruptionEndedNotification, object: nil, queue: .main, using: resumeHandler),
    ]
  }

  private func stopLifecycleObservers() {
    let center = NotificationCenter.default
    for obs in lifecycleObservers {
      center.removeObserver(obs)
    }
    lifecycleObservers.removeAll()
  }

  private func startThermalMonitor() {
    guard thermalMonitor == nil else { return }
    thermalMonitor = ThermalMonitor { [weak self] state in
      self?.abrController?.onThermalState(state)
      self?.emitTelemetry()
    }
    thermalMonitor?.start()
  }

  private func startSnapshotLoop() {
    snapshotTimer?.invalidate()
    // 2 Hz snapshot cap avoids 60fps GPU/CPU redraws on mostly-static cricket scoreboards.
    snapshotTimer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in
      guard let self, (self.overlayVisible || self.isPaused), let webView = self.overlayWrapper?.webView else { return }
      guard webView.bounds.width > 0, webView.bounds.height > 0 else { return }
      let config = WKSnapshotConfiguration()
      config.afterScreenUpdates = false
      config.rect = webView.bounds
      webView.takeSnapshot(with: config) { [weak self] image, _ in
        guard let cgImage = image?.cgImage else { return }
        self?.overlayEffect.updateSnapshot(CIImage(cgImage: cgImage))
      }
    }
  }

  private func startTelemetryLoop() {
    telemetryTimer?.invalidate()
    // Throttled to 1 event every 2 seconds (never per video frame).
    telemetryTimer = Timer.scheduledTimer(withTimeInterval: 2.0, repeats: true) { [weak self] _ in
      self?.emitTelemetry()
    }
  }

  private func applyVideoBitrate(_ bps: Int) {
    currentBitrateBps = bps
    #if canImport(HaishinKit)
    guard let stream = rtmpStream else { return }
    let w = currentWidth
    let h = currentHeight
    Task {
      let settings = VideoCodecSettings(
        videoSize: .init(width: w, height: h),
        bitRate: bps,
        profileLevel: kVTProfileLevel_H264_Main_AutoLevel as String,
        scalingMode: .trim,
        bitRateMode: .average,
        maxKeyFrameIntervalDuration: 2,
        allowFrameReordering: false,
        isHardwareEncoderEnabled: true
      )
      await stream.setVideoSettings(settings)
    }
    #endif
  }

  private func emitState(_ state: String, reason: String? = nil) {
    var body: [String: Any] = [
      "state": state,
      "timestampMs": Date().timeIntervalSince1970 * 1000,
    ]
    if let reason {
      body["reason"] = LogRedactor.redact(reason)
    }
    eventHandler?("InningsHQLiveStreamStateChange", body)
  }

  private func emitError(code: String, message: String, fatal: Bool) {
    eventHandler?("InningsHQLiveStreamError", [
      "code": code,
      "message": LogRedactor.redact(message),
      "fatal": fatal,
      "timestampMs": Date().timeIntervalSince1970 * 1000,
    ])
  }

  private func emitTelemetry() {
    #if canImport(HaishinKit)
    if isStreaming, let stream = rtmpStream {
      Task { [weak self] in
        let measuredBps = await stream.info.currentBytesPerSecond * 8
        let fps = Int(await stream.currentFPS)
        DispatchQueue.main.async { [weak self] in
          guard let self else { return }
          if measuredBps > 0 {
            self.currentBitrateBps = measuredBps
            if let health = self.abrController?.onMeasuredBitrate(measuredBps) {
              self.currentNetworkHealth = health
            }
          }
          if fps > 0 {
            self.currentFps = fps
          }
          self.sendTelemetryEvent()
        }
      }
      return
    }
    #endif
    sendTelemetryEvent()
  }

  private func sendTelemetryEvent() {
    eventHandler?("InningsHQLiveStreamTelemetry", [
      "bitrateBps": currentBitrateBps,
      "targetBitrateBps": abrController?.currentTargetBps ?? currentBitrateBps,
      "fps": currentFps,
      "droppedFrames": 0,
      "thermalState": thermalMonitor?.currentState ?? "unknown",
      "networkHealth": currentNetworkHealth,
      "overlayVisible": overlayVisible,
      "isMuted": isMuted,
      "cameraFacing": cameraFacing,
      "zoomLevel": Double(currentZoom),
      "width": currentWidth,
      "height": currentHeight,
      "timestampMs": Date().timeIntervalSince1970 * 1000,
    ])
  }
}
