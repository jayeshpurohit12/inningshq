package com.inningshq.livestream

import android.content.Context
import android.os.Build
import android.os.PowerManager

/**
 * Monitors device thermal status on Android 10+ (API 29+) so ABR can step down
 * bitrate proactively before the OS throttles or terminates the broadcast.
 */
class ThermalMonitor(
  context: Context,
  private val onStatusChanged: (String) -> Unit,
) {
  private val powerManager = context.applicationContext.getSystemService(Context.POWER_SERVICE) as? PowerManager
  private var listener: PowerManager.OnThermalStatusChangedListener? = null
  @Volatile var currentState: String = "nominal"
    private set

  fun start() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || powerManager == null) {
      currentState = "unknown"
      return
    }
    if (listener != null) return

    currentState = mapThermalStatus(powerManager.currentThermalStatus)
    val thermalListener = PowerManager.OnThermalStatusChangedListener { status ->
      val mapped = mapThermalStatus(status)
      if (mapped != currentState) {
        currentState = mapped
        LogRedactor.w("Thermal state changed -> $mapped")
        onStatusChanged(mapped)
      }
    }
    listener = thermalListener
    powerManager.addThermalStatusListener(thermalListener)
  }

  fun stop() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && powerManager != null) {
      listener?.let {
        try {
          powerManager.removeThermalStatusListener(it)
        } catch (_: Exception) {
          // Already unregistered
        }
      }
    }
    listener = null
  }

  private fun mapThermalStatus(status: Int): String = when (status) {
    PowerManager.THERMAL_STATUS_NONE -> "nominal"
    PowerManager.THERMAL_STATUS_LIGHT -> "fair"
    PowerManager.THERMAL_STATUS_MODERATE -> "moderate"
    PowerManager.THERMAL_STATUS_SEVERE -> "serious"
    PowerManager.THERMAL_STATUS_CRITICAL -> "critical"
    PowerManager.THERMAL_STATUS_EMERGENCY,
    PowerManager.THERMAL_STATUS_SHUTDOWN,
    -> "shutdown"
    else -> "unknown"
  }
}
