package com.retailpos

import android.app.Application
import com.retailpos.data.AppDatabase

class POSApplication : Application() {
    // Database instance
    val database: AppDatabase by lazy { AppDatabase.getDatabase(this) }
    
    override fun onCreate() {
        super.onCreate()
    }
}
