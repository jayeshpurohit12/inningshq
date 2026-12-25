package com.inningshq.livestream

import android.util.Log

/**
 * Redacts RTMPS stream keys, query secrets, and bearer tokens before any
 * message reaches Logcat, React Native events, or crash reporting.
 */
object LogRedactor {
  private const val TAG = "InningsHQLive"

  private val rtmpKeyRegex = Regex("(rtmps?://[^/\\s]+/[^/\\s]+/)([^\\s?#]+)", RegexOption.IGNORE_CASE)
  private val querySecretRegex = Regex(
    "([?&](?:token|access_token|auth|key|stream_key|streamKey|sig|signature)=)([^&\\s]+)",
    RegexOption.IGNORE_CASE,
  )
  private val bearerRegex = Regex("(Bearer\\s+)[A-Za-z0-9\\-._~+/]+=*", RegexOption.IGNORE_CASE)

  @Volatile
  private var activeSecret: String? = null

  fun setActiveSecret(secret: String?) {
    activeSecret = secret?.takeIf { it.length >= 4 }
  }

  fun redact(raw: String): String {
    var out = rtmpKeyRegex.replace(raw, "$1****")
    out = querySecretRegex.replace(out, "$1****")
    out = bearerRegex.replace(out, "$1****")
    val secret = activeSecret
    if (!secret.isNullOrEmpty()) {
      out = out.replace(secret, "****")
    }
    return out
  }

  fun d(message: String) = Log.d(TAG, redact(message))
  fun w(message: String) = Log.w(TAG, redact(message))
  fun e(message: String, error: Throwable? = null) {
    if (error != null) {
      Log.e(TAG, redact("$message: ${error.message ?: error.javaClass.simpleName}"))
    } else {
      Log.e(TAG, redact(message))
    }
  }
}
