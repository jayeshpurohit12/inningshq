import Foundation
import os.log

/// Redacts RTMPS stream keys, query secrets, and bearer tokens before any
/// message reaches OSLog, React Native events, or crash reports.
enum LogRedactor {
  private static let logger = Logger(subsystem: "com.inningshq", category: "LiveStream")
  private static let lock = NSLock()
  private static var activeSecret: String?

  private static let rtmpRegex = try? NSRegularExpression(
    pattern: "(rtmps?://[^/\\s]+/[^/\\s]+/)([^\\s?#]+)",
    options: [.caseInsensitive]
  )
  private static let queryRegex = try? NSRegularExpression(
    pattern: "([?&](?:token|access_token|auth|key|stream_key|streamKey|sig|signature)=)([^&\\s]+)",
    options: [.caseInsensitive]
  )
  private static let bearerRegex = try? NSRegularExpression(
    pattern: "(Bearer\\s+)[A-Za-z0-9\\-._~+/]+=*",
    options: [.caseInsensitive]
  )

  static func setActiveSecret(_ secret: String?) {
    lock.lock()
    defer { lock.unlock() }
    if let secret = secret, secret.count >= 4 {
      activeSecret = secret
    } else {
      activeSecret = nil
    }
  }

  static func redact(_ raw: String) -> String {
    var result = raw
    let range = NSRange(result.startIndex..., in: result)
    if let regex = rtmpRegex {
      result = regex.stringByReplacingMatches(in: result, options: [], range: range, withTemplate: "$1****")
    }
    let queryRange = NSRange(result.startIndex..., in: result)
    if let regex = queryRegex {
      result = regex.stringByReplacingMatches(in: result, options: [], range: queryRange, withTemplate: "$1****")
    }
    let bearerRange = NSRange(result.startIndex..., in: result)
    if let regex = bearerRegex {
      result = regex.stringByReplacingMatches(in: result, options: [], range: bearerRange, withTemplate: "$1****")
    }

    lock.lock()
    let secret = activeSecret
    lock.unlock()
    if let secret = secret, !secret.isEmpty {
      result = result.replacingOccurrences(of: secret, with: "****")
    }
    return result
  }

  static func debug(_ message: String) {
    logger.debug("\(redact(message), privacy: .public)")
  }

  static func warning(_ message: String) {
    logger.warning("\(redact(message), privacy: .public)")
  }

  static func error(_ message: String) {
    logger.error("\(redact(message), privacy: .public)")
  }
}
