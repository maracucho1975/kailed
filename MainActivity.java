package com.kailed.eld;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.WebChromeClient;
import android.webkit.JavascriptInterface;
import android.content.Context;
import android.widget.Toast;
import android.view.KeyEvent;
import android.os.Handler;

public class MainActivity extends Activity {

    private WebView webView;
    private Handler mainHandler = new Handler();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // Inicializar WebView
        webView = findViewById(R.id.webview);
        setupWebView();
        
        // Cargar aplicación KAILED ELD
        webView.loadUrl("file:///android_asset/kailed_eld.html");
    }

    private void setupWebView() {
        WebSettings webSettings = webView.getSettings();
        
        // Configuraciones básicas
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        webSettings.setLocalStorageEnabled(true);
        webSettings.setDatabaseEnabled(true);
        webSettings.setAllowFileAccess(true);
        webSettings.setAllowContentAccess(true);
        webSettings.setAllowFileAccessFromFileURLs(true);
        webSettings.setAllowUniversalAccessFromFileURLs(true);
        
        // Configuraciones avanzadas para ELD
        webSettings.setGeolocationEnabled(true);
        webSettings.setJavaScriptCanOpenWindowsAutomatically(true);
        webSettings.setSupportMultipleWindows(false);
        webSettings.setLoadWithOverviewMode(true);
        webSettings.setUseWideViewPort(true);
        webSettings.setBuiltInZoomControls(false);
        webSettings.setDisplayZoomControls(false);
        webSettings.setSupportZoom(false);
        
        // Cache y rendimiento
        webSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
        webSettings.setAppCacheEnabled(true);
        webSettings.setAppCachePath(getApplicationContext().getCacheDir().getAbsolutePath());
        
        // WebView client
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                // Mantener navegación dentro de la app
                if (url.startsWith("file://") || url.startsWith("data:")) {
                    return false;
                }
                return true;
            }
            
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                // Página cargada completamente
                mainHandler.post(() -> {
                    Toast.makeText(MainActivity.this, "KAILED ELD Cargado ✅", Toast.LENGTH_SHORT).show();
                });
            }
        });
        
        // Chrome client para JavaScript alerts y console
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onJsAlert(WebView view, String url, String message, android.webkit.JsResult result) {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show();
                result.confirm();
                return true;
            }
        });
        
        // Interfaz JavaScript para comunicación nativa
        webView.addJavascriptInterface(new KailedEldInterface(), "KailedAndroid");
    }

    // Interfaz para comunicación JavaScript-Android
    public class KailedEldInterface {
        @JavascriptInterface
        public void showToast(String message) {
            mainHandler.post(() -> {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show();
            });
        }
        
        @JavascriptInterface
        public void logHosEntry(String data) {
            // Aquí puedes agregar logging local si es necesario
            mainHandler.post(() -> {
                Toast.makeText(MainActivity.this, "📝 HOS registrado", Toast.LENGTH_SHORT).show();
            });
        }
        
        @JavascriptInterface
        public void vibrate() {
            // Vibración para feedback táctil
            android.os.Vibrator vibrator = (android.os.Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null) {
                vibrator.vibrate(50);
            }
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        // Manejar botón "Atrás"
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.onPause();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}