package com.kailed.eld

import android.app.Activity
import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebSettings
import android.webkit.WebChromeClient
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.content.Context
import android.widget.Toast
import android.view.KeyEvent
import android.os.Handler
import android.os.Looper
import android.os.Vibrator

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private val mainHandler = Handler(Looper.getMainLooper())

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Inicializar WebView
        webView = findViewById(R.id.webview)
        setupWebView()
        
        // Cargar aplicación KAILED ELD
        webView.loadUrl("file:///android_asset/kailed_eld.html")
    }

    private fun setupWebView() {
        val webSettings = webView.settings.apply {
            // Configuraciones básicas
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            allowFileAccessFromFileURLs = true
            allowUniversalAccessFromFileURLs = true
            
            // Configuraciones avanzadas para ELD
            setGeolocationEnabled(true)
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(false)
            loadWithOverviewMode = true
            useWideViewPort = true
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
            
            // Cache y rendimiento
            cacheMode = WebSettings.LOAD_DEFAULT
            setAppCacheEnabled(true)
            setAppCachePath(applicationContext.cacheDir.absolutePath)
        }
        
        // WebView client
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                // Mantener navegación dentro de la app
                return when {
                    url?.startsWith("file://") == true || url?.startsWith("data:") == true -> false
                    else -> true
                }
            }
            
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                // Página cargada completamente
                mainHandler.post {
                    Toast.makeText(this@MainActivity, "KAILED ELD Cargado ✅", Toast.LENGTH_SHORT).show()
                }
            }
        }
        
        // Chrome client para JavaScript alerts y console
        webView.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                Toast.makeText(this@MainActivity, message, Toast.LENGTH_LONG).show()
                result?.confirm()
                return true
            }
        }
        
        // Interfaz JavaScript para comunicación nativa
        webView.addJavascriptInterface(KailedEldInterface(), "KailedAndroid")
    }

    // Interfaz para comunicación JavaScript-Android
    inner class KailedEldInterface {
        @JavascriptInterface
        fun showToast(message: String) {
            mainHandler.post {
                Toast.makeText(this@MainActivity, message, Toast.LENGTH_SHORT).show()
            }
        }
        
        @JavascriptInterface
        fun logHosEntry(data: String) {
            // Aquí puedes agregar logging local si es necesario
            mainHandler.post {
                Toast.makeText(this@MainActivity, "📝 HOS registrado", Toast.LENGTH_SHORT).show()
            }
        }
        
        @JavascriptInterface
        fun vibrate() {
            // Vibración para feedback táctil
            val vibrator = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            vibrator?.let {
                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                    it.vibrate(android.os.VibrationEffect.createOneShot(50, android.os.VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    it.vibrate(50)
                }
            }
        }
        
        @JavascriptInterface
        fun getCurrentLocation(): String {
            // Aquí puedes implementar GPS real si necesario
            return """{"lat": 40.7589, "lng": -73.9851, "accuracy": 3}"""
        }
        
        @JavascriptInterface
        fun saveHosData(data: String) {
            // Guardar datos HOS localmente
            val sharedPrefs = getSharedPreferences("kailed_eld", Context.MODE_PRIVATE)
            sharedPrefs.edit().putString("hos_data_${System.currentTimeMillis()}", data).apply()
        }
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        // Manejar botón "Atrás"
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack()
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}