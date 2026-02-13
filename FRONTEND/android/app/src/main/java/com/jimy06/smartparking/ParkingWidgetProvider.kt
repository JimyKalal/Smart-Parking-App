package com.jimy06.smartparking

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import com.jimy06.smartparking.R

class ParkingWidgetProvider : AppWidgetProvider() {

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == "com.jimy06.smartparking.ACTION_WIDGET_UPDATE") {
            updateAllWidgets(context)
        }
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        startAlarm(context)
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        stopAlarm(context)
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun startAlarm(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, ParkingWidgetProvider::class.java).apply {
            action = "com.jimy06.smartparking.ACTION_WIDGET_UPDATE"
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        
        // Update every 1 minute
        alarmManager.setRepeating(
            AlarmManager.ELAPSED_REALTIME,
            SystemClock.elapsedRealtime() + 60000,
            60000,
            pendingIntent
        )
    }

    private fun stopAlarm(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, ParkingWidgetProvider::class.java).apply {
            action = "com.jimy06.smartparking.ACTION_WIDGET_UPDATE"
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        if (pendingIntent != null) {
            alarmManager.cancel(pendingIntent)
        }
    }

    companion object {
        fun updateAppWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
            val prefs = context.getSharedPreferences("ParkingWidgetPrefs", Context.MODE_PRIVATE)
            val bookingJson = prefs.getString("active_booking", null)
            
            val views = RemoteViews(context.packageName, R.layout.parking_widget)

            if (bookingJson != null) {
                try {
                    val booking = JSONObject(bookingJson)
                    val zoneName = booking.optString("zoneName", "Unknown Zone")
                    val spotNumber = booking.optString("spotNumber", "--")
                    val vehicleNumber = booking.optString("vehicleNumber", "N/A")
                    val endTime = booking.optLong("endTime", 0L)

                    views.setViewVisibility(R.id.active_booking_container, View.VISIBLE)
                    views.setViewVisibility(R.id.no_booking_container, View.GONE)

                    views.setTextViewText(R.id.widget_zone_name, zoneName)
                    views.setTextViewText(R.id.widget_spot_number, "Spot: $spotNumber")
                    views.setTextViewText(R.id.widget_vehicle_number, "Vehicle: $vehicleNumber")

                    val remainingMillis = endTime - System.currentTimeMillis()
                    val minutes = (remainingMillis / 60000).toInt()
                    
                    if (minutes <= 0) {
                        views.setTextViewText(R.id.widget_timer, "Expired")
                        views.setTextColor(R.id.widget_timer, android.graphics.Color.parseColor("#EF4444"))
                    } else {
                        views.setTextViewText(R.id.widget_timer, "${minutes}m")
                        if (minutes < 10) {
                            views.setTextColor(R.id.widget_timer, android.graphics.Color.parseColor("#EF4444"))
                        } else {
                            views.setTextColor(R.id.widget_timer, android.graphics.Color.parseColor("#10B981"))
                        }
                    }

                } catch (e: Exception) {
                    showEmptyState(views)
                }
            } else {
                showEmptyState(views)
            }

            val intent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            
            views.setOnClickPendingIntent(R.id.btn_open_app, pendingIntent)
            views.setOnClickPendingIntent(R.id.btn_find_parking, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }

        private fun showEmptyState(views: RemoteViews) {
            views.setViewVisibility(R.id.active_booking_container, View.GONE)
            views.setViewVisibility(R.id.no_booking_container, View.VISIBLE)
        }

        fun updateAllWidgets(context: Context) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val componentName = ComponentName(context, ParkingWidgetProvider::class.java)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(componentName)
            for (appWidgetId in appWidgetIds) {
                updateAppWidget(context, appWidgetManager, appWidgetId)
            }
        }
    }
}
