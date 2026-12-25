import Foundation

/// Adaptive Bitrate (ABR) controller stepping down encoding bitrate on network
/// congestion or thermal pressure to prevent unbounded packet queues.
final class AbrController {
  private let ladder: [Int]
  private var ladderIndex: Int = 0
  private var thermalCapIndex: Int = 0
  private var lastChangeAt: TimeInterval = 0
  private let cooldownSec: TimeInterval = 4.0
  private let onTargetBitrateChanged: (Int) -> Void

  var currentTargetBps: Int {
    ladder[ladderIndex]
  }

  init(
    maxBitrateBps: Int,
    minBitrateBps: Int,
    onTargetBitrateChanged: @escaping (Int) -> Void
  ) {
    let candidates = [maxBitrateBps, 1_800_000, minBitrateBps]
      .filter { $0 >= minBitrateBps && $0 <= maxBitrateBps }
    let uniqueSorted = Array(Set(candidates)).sorted(by: >)
    self.ladder = uniqueSorted.isEmpty ? [minBitrateBps] : uniqueSorted
    self.onTargetBitrateChanged = onTargetBitrateChanged
  }

  func reset() {
    ladderIndex = 0
    thermalCapIndex = 0
    lastChangeAt = Date().timeIntervalSince1970
  }

  func onMeasuredBitrate(_ measuredBps: Int) -> String {
    let now = Date().timeIntervalSince1970
    let target = currentTargetBps
    let ratio = target > 0 ? Double(measuredBps) / Double(target) : 1.0

    let health: String
    if measuredBps <= 0 {
      health = "offline"
    } else if ratio >= 0.85 {
      health = "excellent"
    } else if ratio >= 0.65 {
      health = "good"
    } else if ratio >= 0.45 {
      health = "fair"
    } else {
      health = "poor"
    }

    if now - lastChangeAt < cooldownSec { return health }

    if ratio < 0.7 && ladderIndex < ladder.count - 1 {
      ladderIndex += 1
      lastChangeAt = now
      let next = currentTargetBps
      LogRedactor.warning("ABR step-down (congestion) -> \(next / 1000) kbps")
      onTargetBitrateChanged(next)
    } else if ratio > 0.95 && ladderIndex > thermalCapIndex {
      ladderIndex -= 1
      lastChangeAt = now
      let next = currentTargetBps
      LogRedactor.debug("ABR step-up (recovery) -> \(next / 1000) kbps")
      onTargetBitrateChanged(next)
    }

    return health
  }

  func onThermalState(_ state: String) {
    let newCap: Int
    switch state {
    case "critical", "shutdown":
      newCap = ladder.count - 1
    case "moderate", "serious":
      newCap = min(1, ladder.count - 1)
    default:
      newCap = 0
    }
    thermalCapIndex = newCap
    if ladderIndex < thermalCapIndex {
      ladderIndex = thermalCapIndex
      lastChangeAt = Date().timeIntervalSince1970
      let next = currentTargetBps
      LogRedactor.warning("ABR step-down (thermal=\(state)) -> \(next / 1000) kbps")
      onTargetBitrateChanged(next)
    }
  }
}
