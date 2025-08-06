# GUÍA COMPLETA: CREAR APK DE KAILED ELD

## PASO 1: INSTALACIÓN DE HERRAMIENTAS

### Android Studio Setup:
1. Descarga Android Studio desde: https://developer.android.com/studio
2. Instala Android Studio (incluye SDK)
3. Abre Android Studio
4. Tools → SDK Manager → Instala Android API 31+
5. Tools → AVD Manager → Crea Virtual Device

## PASO 2: CREAR PROYECTO ANDROID

### Nuevo Proyecto:
1. New Project → Empty Activity
2. Name: KAILED ELD
3. Package: com.kailed.eld
4. Language: Java
5. Minimum SDK: API 24 (Android 7.0)

## PASO 3: CONFIGURAR WEBVIEW

### Modificar MainActivity.java:
```java
package com.kailed.eld;

import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;

public class MainActivity extends AppCompatActivity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        webView = findViewById(R.id.webview);
        
        // Configurar WebView
        WebSettings webSettings = webView.getSettings();
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        webSettings.setAllowFileAccess(true);
        webSettings.setAllowContentAccess(true);
        
        // Evitar abrir navegador externo
        webView.setWebViewClient(new WebViewClient());
        
        // Cargar KAILED ELD HTML
        webView.loadUrl("file:///android_asset/kailed-eld.html");
    }
    
    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
```

### Modificar activity_main.xml:
```xml
<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

</RelativeLayout>
```

## PASO 4: AGREGAR ARCHIVOS HTML

### Crear carpeta assets:
1. Right-click en app → New → Folder → Assets Folder
2. Copiar KAILED-ELD-App.html a app/src/main/assets/
3. Renombrar a: kailed-eld.html

## PASO 5: CONFIGURAR PERMISOS

### AndroidManifest.xml:
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.kailed.eld">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.VIBRATE" />
    
    <application
        android:allowBackup="true"
        android:icon="@drawable/kailed_icon"
        android:label="KAILED ELD"
        android:theme="@style/AppTheme">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        
    </application>
</manifest>
```

## PASO 6: AGREGAR ICONO

### Crear icono KAILED:
1. Right-click res → New → Image Asset
2. Asset Type: Launcher Icons
3. Name: kailed_icon
4. Foreground Layer: 🚛 KAILED logo
5. Background Color: #3b82f6

## PASO 7: CONFIGURAR BUILD

### app/build.gradle:
```gradle
android {
    compileSdk 33
    
    defaultConfig {
        applicationId "com.kailed.eld"
        minSdk 24
        targetSdk 33
        versionCode 1
        versionName "1.0.0"
    }
    
    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt')
        }
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.9.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
}
```

## PASO 8: GENERAR APK

### Build APK:
1. Build → Generate Signed Bundle/APK
2. Seleccionar APK
3. Crear nuevo keystore:
   - Key store path: kailed-eld-keystore.jks
   - Password: kailedeld2024
   - Key alias: kailed-eld
   - Validity: 25 años
4. Build Type: release
5. Click Finish
6. APK generado en: app/release/app-release.apk

## PASO 9: PROBAR APK

### Instalación:
1. Transferir APK a dispositivo Android
2. Habilitar "Orígenes desconocidos"
3. Instalar APK
4. Abrir KAILED ELD
5. Probar todas las funciones

## PASO 10: OPTIMIZACIONES

### Mejoras adicionales:
```java
// Agregar en MainActivity.java
webView.addJavascriptInterface(new WebAppInterface(this), "Android");

// Clase para interactuar con JavaScript
public class WebAppInterface {
    Context mContext;
    
    WebAppInterface(Context c) {
        mContext = c;
    }
    
    @JavascriptInterface
    public void showToast(String toast) {
        Toast.makeText(mContext, toast, Toast.LENGTH_SHORT).show();
    }
    
    @JavascriptInterface
    public void vibrate(int milliseconds) {
        Vibrator vibrator = (Vibrator) mContext.getSystemService(Context.VIBRATOR_SERVICE);
        vibrator.vibrate(milliseconds);
    }
}
```

## RESULTADO FINAL

### APK de KAILED ELD incluirá:
- ✅ App nativa Android
- ✅ Icono KAILED en pantalla
- ✅ Dashboard completo HTML
- ✅ Funciones offline
- ✅ Notificaciones push
- ✅ Tamaño: ~8-12 MB
- ✅ Compatible Android 7.0+

### Distribución:
- Instalar directamente (sideload)
- Google Play Store (requiere cuenta developer $25)
- Amazon Appstore
- APK directo por email/web