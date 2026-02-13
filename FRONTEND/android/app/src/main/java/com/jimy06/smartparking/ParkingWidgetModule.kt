package com.jimy06.smartparking

import android.content.Context
import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import org.json.JSONObject

class ParkingWidgetModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "ParkingWidgetModule"
    }

    @ReactMethod
    fun updateWidgetData(data: ReadableMap?) {
        val context = reactApplicationContext
        val prefs = context.getSharedPreferences("ParkingWidgetPrefs", Context.MODE_PRIVATE)
        
        if (data == null) {
            prefs.edit().remove("active_booking").apply()
        } else {
            val json = JSONObject()
            json.put("zoneName", data.getString("zoneName"))
            json.put("spotNumber", data.getString("spotNumber"))
            json.put("vehicleNumber", data.getString("vehicleNumber"))
            json.put("endTime", data.getDouble("endTime").toLong())
            
            prefs.edit().putString("active_booking", json.toString()).apply()
        }

        // Trigger widget update
        ParkingWidgetProvider.updateAllWidgets(context)
    }
}
