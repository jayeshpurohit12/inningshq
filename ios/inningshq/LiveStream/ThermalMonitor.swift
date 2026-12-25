import Foundation

/// Observes ProcessInfo.thermalStateDidChangeNotification so ABR can step down
/// bitrate proactively before iOS throttles or kills the broadcast.
final class ThermalMonitor {
  private var observer: NSObjectProtocol?
  private let onChange: (String) -> Void
  private(set) var currentState: String = "nominal"

  init(onChange: @escaping (String) -> Void) {
    self.onChange = onChange
    self.currentState = Self.map(ProcessInfo.processInfo.thermalState)
  }

  func start() {
    guard observer == nil else { return }
    currentState = Self.map(ProcessInfo.processInfo.thermalState)
    observer = NotificationCenter.default.addObserver(
      forName: ProcessInfo.thermalStateDidChangeNotification,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      guard let self else { return }
      let mapped = Self.map(ProcessInfo.processInfo.thermalState)
      if mapped != self.currentState {
        self.currentState = mapped
        LogRedactor.warning("Thermal state changed -> \(mapped)")
        self.onChange(mapped)
      }
    }
  }

  func stop() {
    if let observer {
      NotificationCenter.default.removeObserver(observer)
      self.observer = nil
    }
  }

  deinit {
    stop()
  }

  private static func map(_ state: ProcessInfo.ThermalState) -> String {
    switch state {
    case .nominal:
      return "nominal"
    case .fair:
      return "fair"
    case .serious:
      return "serious"
    case .critical:
      return "critical"
    @unknown default:
      return "unknown"
    }
  }
}
