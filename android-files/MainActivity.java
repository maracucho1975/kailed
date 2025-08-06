package com.kailed.eld;

import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;
import android.content.Context;
import android.widget.Toast;
import android.os.Vibrator;
import android.view.KeyEvent;
import android.content.pm.ActivityInfo;

public class MainActivity extends AppCompatActivity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Forzar orientación portrait
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        
        // Ocultar action bar para fullscreen
        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }
        
        setContentView(R.layout.activity_main);
        
        webView = findViewById(R.id.webview);
        setupWebView();
        
        // Cargar KAILED ELD HTML desde assets
        webView.loadUrl("file:///android_asset/kailed-eld.html");
    }
    
    private void setupWebView() {
        WebSettings webSettings = webView.getSettings();
        
        // Habilitar JavaScript
        webSettings.setJavaScriptEnabled(true);
        
        // Habilitar DOM Storage
        webSettings.setDomStorageEnabled(true);
        
        // Habilitar Local Storage
        webSettings.setDatabaseEnabled(true);
        
        // Permitir acceso a archivos
        webSettings.setAllowFileAccess(true);
        webSettings.setAllowContentAccess(true);
        webSettings.setAllowFileAccessFromFileURLs(true);
        webSettings.setAllowUniversalAccessFromFileURLs(true);
        
        // Configurar cache
        webSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
        webSettings.setAppCacheEnabled(true);
        
        // Zoom y viewport
        webSettings.setSupportZoom(false);
        webSettings.setBuiltInZoomControls(false);
        webSettings.setUseWideViewPort(true);
        webSettings.setLoadWithOverviewMode(true);
        
        // User Agent personalizado
        webSettings.setUserAgentString(webSettings.getUserAgentString() + " KailedELD/1.0");
        
        // Evitar abrir enlaces en navegador externo
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                view.loadUrl(url);
                return true;
            }
            
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                
                // Inyectar JavaScript para mejorar experiencia móvil
                view.evaluateJavascript(
                    "document.addEventListener('DOMContentLoaded', function() {" +
                    "  console.log('KAILED ELD loaded in Android WebView');" +
                    "  if (typeof Android !== 'undefined') {" +
                    "    console.log('Android interface available');" +
                    "  }" +
                    "});", null
                );
            }
        });
        
        // Agregar interfaz JavaScript para comunicación con Android
        webView.addJavascriptInterface(new WebAppInterface(this), "Android");
    }
    
    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        // Manejar botón de retroceso
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        
        return super.onKeyDown(keyCode, event);
    }
    
    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
    
    // Clase para interfaz JavaScript-Android
    public class WebAppInterface {
        Context mContext;
        
        WebAppInterface(Context c) {
            mContext = c;
        }
        
        @JavascriptInterface
        public void showToast(String message) {
            runOnUiThread(() -> 
                Toast.makeText(mContext, message, Toast.LENGTH_SHORT).show()
            );
        }
        
        @JavascriptInterface
        public void vibrate(int milliseconds) {
            try {
                Vibrator vibrator = (Vibrator) mContext.getSystemService(Context.VIBRATOR_SERVICE);
                if (vibrator != null) {
                    vibrator.vibrate(milliseconds);
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        
        @JavascriptInterface
        public String getAppVersion() {
            return "1.0.0";
        }
        
        @JavascriptInterface
        public String getDeviceInfo() {
            return android.os.Build.MODEL + " " + android.os.Build.VERSION.RELEASE;
        }
        
        @JavascriptInterface
        public void logHOSEntry(String data) {
            // Aquí podrías guardar datos HOS en base de datos local
            android.util.Log.d("KAILED_HOS", data);
        }
    }
}