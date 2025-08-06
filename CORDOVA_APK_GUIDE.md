# CREAR APK CON CORDOVA - KAILED ELD

## INSTALACIÓN RÁPIDA

### 1. Instalar Node.js y Cordova:
```bash
# Instalar Node.js desde nodejs.org
npm install -g cordova
```

### 2. Crear proyecto Cordova:
```bash
cordova create KailedELD com.kailed.eld "KAILED ELD"
cd KailedELD
```

### 3. Agregar plataforma Android:
```bash
cordova platform add android
```

### 4. Reemplazar contenido:
- Copiar KAILED-ELD-App.html a www/index.html
- Modificar config.xml:

```xml
<widget id="com.kailed.eld" version="1.0.0" xmlns="http://www.w3.org/ns/widgets">
    <name>KAILED ELD</name>
    <description>Electronic Logging Device - Superior a Apollo ELD</description>
    <author email="kailed@niad.com">KAILED Technologies</author>
    
    <platform name="android">
        <icon src="res/android/icon.png" />
        <preference name="Orientation" value="portrait" />
        <preference name="Fullscreen" value="true" />
    </platform>
    
    <preference name="DisallowOverscroll" value="true" />
    <preference name="BackgroundColor" value="0xff3b82f6" />
</widget>
```

### 5. Compilar APK:
```bash
cordova build android --release
```

### 6. APK generado en:
```
platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk
```

## FIRMAR APK

### Crear keystore:
```bash
keytool -genkey -v -keystore kailed-eld.keystore -alias kailed -keyalg RSA -keysize 2048 -validity 10000
```

### Firmar APK:
```bash
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore kailed-eld.keystore app-release-unsigned.apk kailed
zipalign -v 4 app-release-unsigned.apk KAILED-ELD.apk
```

## RESULTADO:
- ✅ APK firmado listo para instalar
- ✅ Tamaño: 6-8 MB
- ✅ Compatible con Android 5.0+