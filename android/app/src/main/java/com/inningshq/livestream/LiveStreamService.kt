package com.inningshq.livestream

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.inningshq.MainActivity
import com.inningshq.R

/**
 * Android 14+ Foreground Service keeping the RTMPS broadcast alive during
 * 2–3 hour outdoor cricket matches even if the screen dims or app momentarily
 * loses foreground focus.
 */
class LiveStreamService : Service() {
  private var wakeLock: PowerManager.WakeLock? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    createNotificationChannel()
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_STOP) {
      LogRedactor.d("Stop action tapped from foreground notification")
      LiveStreamEngine.stopStreamFromService()
      stopSelf()
      return START_NOT_STICKY
    }

    val notification = buildNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      val fgsType =
        ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA or
          ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
      startForeground(NOTIFICATION_ID, notification, fgsType)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }

    acquireWakeLock()
    return START_NOT_STICKY
  }

  private fun acquireWakeLock() {
    if (wakeLock?.isHeld == true) return
    val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager ?: return
    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, WAKE_LOCK_TAG).apply {
      setReferenceCounted(false)
      acquire(MAX_WAKE_LOCK_MS)
    }
  }

  private fun releaseWakeLock() {
    wakeLock?.let {
      if (it.isHeld) {
        try {
          it.release()
        } catch (_: Exception) {
          // ignore
        }
      }
    }
    wakeLock = null
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = getSystemService(NotificationManager::class.java) ?: return
    val channel = NotificationChannel(
      CHANNEL_ID,
      "Live Match Broadcast",
      NotificationManager.IMPORTANCE_LOW,
    ).apply {
      description = "Shows while streaming a live cricket match to YouTube"
      setShowBadge(false)
    }
    manager.createNotificationChannel(channel)
  }

  private fun buildNotification(): Notification {
    val openIntent = Intent(this, MainActivity::class.java).apply {
      flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
    }
    val openPending = PendingIntent.getActivity(
      this,
      0,
      openIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    val stopIntent = Intent(this, LiveStreamService::class.java).apply {
      action = ACTION_STOP
    }
    val stopPending = PendingIntent.getService(
      this,
      1,
      stopIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.mipmap.ic_launcher)
      .setContentTitle("Innings HQ · Live Broadcast")
      .setContentText("Streaming live match to YouTube (RTMPS)")
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setContentIntent(openPending)
      .addAction(0, "Stop Stream", stopPending)
      .build()
  }

  override fun onDestroy() {
    releaseWakeLock()
    super.onDestroy()
  }

  companion object {
    const val ACTION_START = "com.inningshq.livestream.ACTION_START"
    const val ACTION_STOP = "com.inningshq.livestream.ACTION_STOP"
    private const val CHANNEL_ID = "inningshq_live_broadcast"
    private const val NOTIFICATION_ID = 4107
    private const val WAKE_LOCK_TAG = "inningshq:LiveBroadcastWakeLock"
    // Safety ceiling: 4 hours max for a single match broadcast
    private const val MAX_WAKE_LOCK_MS = 4 * 60 * 60 * 1000L

    fun start(context: Context) {
      val intent = Intent(context, LiveStreamService::class.java).apply {
        action = ACTION_START
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }
    }

    fun stop(context: Context) {
      context.stopService(Intent(context, LiveStreamService::class.java))
    }
  }
}
