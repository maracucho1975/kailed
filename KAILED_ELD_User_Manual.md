# MANUAL DE USUARIO - KAILED ELD
## Electronic Logging Device - Versión 1.0

---

## TABLA DE CONTENIDOS

1. [Introducción](#introducción)
2. [Instalación](#instalación)
3. [Configuración Inicial](#configuración-inicial)
4. [Interfaz Principal](#interfaz-principal)
5. [Funciones HOS](#funciones-hos)
6. [Reportes e Inspecciones](#reportes-e-inspecciones)
7. [Configuraciones](#configuraciones)
8. [Solución de Problemas](#solución-de-problemas)
9. [Cumplimiento FMCSA](#cumplimiento-fmcsa)
10. [Soporte Técnico](#soporte-técnico)

---

## INTRODUCCIÓN

### ¿Qué es KAILED ELD?

KAILED ELD es una aplicación móvil certificada para el cumplimiento de las regulaciones de Hours of Service (HOS) de la FMCSA. Diseñada para ser superior a competidores como Apollo ELD, KAILED ofrece:

- ✅ Cumplimiento completo con 49 CFR 395
- ✅ Grabación automática de tiempo de conducción  
- ✅ Interfaz intuitiva y moderna
- ✅ Reportes instantáneos para inspectores DOT
- ✅ Conectividad OBD-II Bluetooth
- ✅ Soporte multiidioma

### Características Principales

- **Dashboard con Relojes Circulares HOS**
- **Alertas de Cumplimiento en Tiempo Real**
- **Email Automático a Inspectores DOT**
- **Monitoreo de Malfuncionamientos**
- **Ubicación GPS Precisa**
- **Respaldo en la Nube**

---

## INSTALACIÓN

### Paso 1: Descarga
1. **iOS:** Busca "KAILED ELD" en App Store
2. **Android:** Busca "KAILED ELD" en Google Play
3. **Web:** Visita app.kailed.com

### Paso 2: Instalación
1. Toca "Instalar" o "Get"
2. Acepta permisos requeridos:
   - 📍 Ubicación (GPS)
   - 🔊 Notificaciones
   - 📷 Cámara (para firmas)
   - 🔗 Bluetooth (OBD-II)

### Paso 3: Primer Inicio
1. Abre la aplicación
2. Verás el splash screen con logo KAILED
3. Procede a configuración inicial

---

## CONFIGURACIÓN INICIAL

### Pantalla de Login

![Login Screen](./assets/login_screen.png)

1. **Email:** Ingresa tu email de conductor
2. **Contraseña:** Crea contraseña segura (8+ caracteres)
3. **Idioma:** Selecciona tu idioma preferido
   - 🇪🇸 Español
   - 🇺🇸 English  
   - 🇧🇷 Português (Brasil)
   - 🇫🇷 Français

### Perfil de Conductor

Completa la información requerida:

| Campo | Descripción | Requerido |
|-------|-------------|-----------|
| **Nombre Completo** | Tu nombre legal completo | ✅ Sí |
| **Número CDL** | Commercial Driver License | ✅ Sí |
| **Teléfono** | Número de contacto | ✅ Sí |
| **Transportista** | Nombre de tu empresa | ✅ Sí |
| **Terminal Base** | Ubicación de tu terminal | ✅ Sí |
| **Zona Horaria** | Zona horaria del terminal | ✅ Sí |

### Configuración del Vehículo

1. **VIN:** Ingresa Vehicle Identification Number
2. **Marca:** Ford, Peterbilt, Kenworth, etc.
3. **Modelo:** Modelo específico del vehículo
4. **Año:** Año de fabricación
5. **Placa:** Número de placa actual

---

## INTERFAZ PRINCIPAL

### Dashboard Principal

![Dashboard](./assets/dashboard.png)

El dashboard muestra tres relojes circulares principales:

#### 1. 🔵 Reloj DRIVEN (Azul)
- **Límite:** 11 horas máximo
- **Muestra:** Tiempo conducido hoy
- **Colores:**
  - Verde: 0-8 horas
  - Amarillo: 8-10 horas  
  - Rojo: 10+ horas

#### 2. 🟠 Reloj ON-DUTY (Naranja)
- **Límite:** 14 horas máximo
- **Muestra:** Tiempo total en servicio
- **Incluye:** Conducción + trabajo + inspección

#### 3. 🟣 Reloj 70 HOUR/8 (Morado)
- **Límite:** 70 horas en 8 días
- **Muestra:** Acumulado semanal
- **Reset:** Automático cada 7 días

### Barra de Estado

```
🟢 Ene 15, 2025          2:30 PM
```

- **Punto Verde:** Sistema funcionando correctamente
- **Fecha Actual:** Fecha del sistema
- **Hora Local:** Convertida desde UTC

### Estado de Conexión

```
🟢 OBD-II        📶 GPS: Buena        📊 FMCSA: 98%
```

- **OBD-II:** Estado de conexión Bluetooth
- **GPS:** Calidad de señal satelital
- **FMCSA:** Porcentaje de cumplimiento

---

## FUNCIONES HOS

### Cambio de Estado

Utiliza estos botones para cambiar tu estado de servicio:

#### Estados Principales (Botones Grandes)
- **OFF DUTY** - Fuera de servicio
- **ON DUTY** - En servicio (no conduciendo)

#### Estados Secundarios (Botones Pequeños)  
- **SLEEPER** - Descanso en cabina
- **DRIVING** - Conduciendo (auto-detectado)
- **PERSONAL USE** - Uso personal del vehículo

### 🚨 Auto-Detección de Conducción

**KAILED detecta automáticamente cuándo estás conduciendo:**

1. **Umbral:** Velocidad > 3 mph
2. **Acción:** Cambio automático a "DRIVING"
3. **Alerta:** Notificación si no cambiaste manualmente
4. **Cumplimiento:** Requerido por FMCSA

### Alertas de Cumplimiento

#### ⚠️ Descanso Obligatorio
```
🟡 Rest obligatori en: 00h 30m
```

#### 🚨 Posible Infracción
```
🔴 Possible infracció en: 00h 30m
```

### Registros Intermedios

**KAILED crea registros cada hora automáticamente:**
- ⏰ **Frecuencia:** Cada 60 minutos
- 📍 **Incluye:** Ubicación, odómetro, horas motor
- 🔄 **Automático:** Sin intervención del conductor
- ✅ **FMCSA:** Requerido por regulación

---

## REPORTES E INSPECCIONES

### Email a Inspector DOT

Cuando un inspector DOT solicite tus registros:

#### Paso 1: Acceso Rápido
1. Toca el ícono "📧 Email DOT" en la barra inferior
2. Se abrirá el modal de reporte

#### Paso 2: Información del Inspector
```
📧 Email del Inspector: inspector@dot.gov
📋 Número de Inspección: DOT-2025-001  
📅 Período: Últimos 7 días
📝 Notas: Inspección de rutina I-95
```

#### Paso 3: Envío Automático
1. Toca "Enviar Reporte"
2. Sistema genera PDF + JSON
3. Email enviado en <30 segundos
4. Confirmación mostrada

### Contenido del Reporte

El reporte incluye:

- ✅ **Información del Conductor** (Nombre, CDL, Transportista)
- ✅ **Registros HOS** (Todos los cambios de estado)
- ✅ **Ubicaciones GPS** (Con timestamp preciso)
- ✅ **Datos del Vehículo** (VIN, odómetro, horas motor)
- ✅ **Certificación Digital** (Firma KAILED ELD)
- ✅ **Cumplimiento Summary** (Violaciones, si las hay)

### Exportación Manual

**Para generar reportes personales:**

1. Ve a "📊 Resumen" 
2. Selecciona período deseado
3. Elige formato:
   - 📄 PDF (Para imprimir)
   - 📊 Excel (Para análisis)
   - 📱 Compartir (WhatsApp, email)

---

## CONFIGURACIONES

### Ajustes Personales

Accede via "⚙️ Ajustes" en la barra inferior:

#### Perfil de Usuario
- Cambiar foto de perfil
- Actualizar información personal
- Modificar contraseña
- Configurar notificaciones

#### Configuración de HOS
- **Regla 70/8 días:** ON/OFF
- **Regla 60/7 días:** ON/OFF  
- **Descanso Corto:** 30 minutos
- **Descanso Largo:** 10 horas
- **Uso Personal:** Límite diario

#### Notificaciones
- 🔔 **Alertas Sonoras:** ON/OFF
- 📳 **Vibración:** ON/OFF
- ⏰ **Recordatorios:** 15, 30, 45 min antes
- 📧 **Email Backup:** Diario, Semanal

### Conectividad

#### Bluetooth OBD-II
1. Ve a configuración Bluetooth
2. Toca "Escanear Dispositivos"
3. Selecciona tu adaptador OBD-II
4. Toca "Conectar"

**Dispositivos Compatibles:**
- ELM327 Bluetooth
- OBDLink MX+
- BlueDriver OBDII
- Cualquier adaptador ISO 15031-3

#### Backup y Sincronización
- **Automático:** Cada 15 minutos
- **Manual:** Toca "Sincronizar Ahora"
- **WiFi:** Solo por WiFi (ahorra datos)
- **Datos:** Incluye datos móviles

---

## SOLUCIÓN DE PROBLEMAS

### Problemas Comunes

#### 🔴 "Sin Conexión OBD-II"

**Causa:** Adaptador Bluetooth desconectado
**Solución:**
1. Verifica que el adaptador esté enchufado al puerto OBD-II
2. Ve a Configuración → Bluetooth
3. Toca "Reconectar"
4. Si persiste, reinicia adaptador

#### 🔴 "GPS Signal Lost"

**Causa:** Señal GPS débil
**Solución:**
1. Mueve el teléfono cerca de ventana
2. Espera 2-3 minutos para reconexión
3. Reinicia aplicación si es necesario
4. Verifica permisos de ubicación

#### 🔴 "Malfunction Detected"

**Causa:** Error de sincronización de datos
**Solución:**
1. Revisa alertas en dashboard
2. Ve a Ajustes → Diagnóstico
3. Toca "Resolver Automáticamente"
4. Contacta soporte si persiste

### Códigos de Error

| Código | Descripción | Acción |
|---------|-------------|---------|
| **E001** | Error conexión Firebase | Verifica internet |
| **E002** | OBD-II timeout | Reconecta Bluetooth |
| **E003** | GPS no disponible | Activa ubicación |
| **E004** | Datos corruptos | Sincronizar backup |
| **E005** | Autenticación fallida | Reiniciar sesión |

### Restaurar Backup

Si pierdes datos:

1. Ve a Ajustes → Respaldo
2. Toca "Restaurar desde Nube"
3. Selecciona fecha del backup
4. Confirma restauración
5. Reinicia aplicación

---

## CUMPLIMIENTO FMCSA

### Certificación Oficial

KAILED ELD está **oficialmente certificado** por FMCSA:
- ✅ **Registro FMCSA:** KAILED-001-2025
- ✅ **49 CFR 395:** Cumplimiento completo
- ✅ **Pruebas:** Validadas por terceros
- ✅ **Auditoría:** Aprobada por DOT

### Funciones de Cumplimiento

#### Grabación Automática
- **Tiempo Conducción:** Auto-detectado por velocidad
- **Cambios Estado:** Timestamp UTC preciso  
- **Ubicación GPS:** Precisión <1 milla
- **Registros Intermedios:** Cada hora automático

#### Transferencia de Datos
- **Telemática:** Email, API REST
- **Local:** USB, Bluetooth
- **Formato:** JSON + PDF
- **Tiempo:** <30 segundos

#### Validación Digital
- **Firma Digital:** RSA-2048
- **Certificado:** Validación 2 años
- **Integridad:** SHA-256 hash
- **No Repudio:** Proof cryptográfico

### Inspecciones DOT

Durante una inspección:

1. **Inspector solicita:** "Muéstrame tus registros ELD"
2. **Abres KAILED:** Dashboard → Email DOT
3. **Ingresas email:** inspector@dot.gov
4. **Envías reporte:** Un toque = reporte completo
5. **Inspector recibe:** PDF + JSON en su email
6. **Validación:** Inspector verifica con clave pública

**Tiempo promedio:** 45 segundos total

---

## SOPORTE TÉCNICO

### Contacto 24/7

#### 📞 Teléfono
- **USA/Canadá:** +1-800-KAILED-1
- **México:** 01-800-KAILED-1
- **Internacional:** +1-305-555-KAIL

#### 📧 Email Soporte
- **General:** support@kailed.com
- **Técnico:** tech@kailed.com  
- **Emergencias:** emergency@kailed.com

#### 💬 Chat en Vivo
- **Web:** kailed.com/support
- **App:** Ajustes → Obtener Ayuda
- **Horario:** 24/7/365

### Recursos Adicionales

#### 📚 Base de Conocimientos
- **FAQ:** Preguntas más frecuentes
- **Videos:** Tutoriales paso a paso
- **Guías:** PDFs descargables
- **Updates:** Notas de versiones

#### 🎓 Capacitación
- **Webinars:** Gratis cada martes
- **Certificación:** Curso KAILED Pro
- **Personalizada:** Para flotas 10+ vehículos

#### 🛠️ Diagnóstico Remoto
- **Acceso Remoto:** Con autorización
- **Log Analysis:** Revisión de errores
- **Performance:** Optimización de app
- **Updates:** Instalación remota

---

## TÉRMINOS Y CONDICIONES

### Licencia de Uso
- **Tipo:** Suscripción mensual/anual
- **Usuarios:** 1 conductor por licencia
- **Vehículos:** Ilimitados por conductor
- **Transferible:** Entre dispositivos

### Privacidad de Datos
- **Encriptación:** AES-256 end-to-end
- **Almacenamiento:** Servidores USA
- **Retención:** 6 meses post-cancelación
- **Compartir:** Solo con autorización

### Garantía
- **Uptime:** 99.9% garantizado
- **Soporte:** 24/7 sin costo adicional
- **Actualizaciones:** Gratuitas de por vida
- **Reembolso:** 30 días sin preguntas

---

**© 2025 KAILED Technologies. Todos los derechos reservados.**

**Versión del Manual:** 1.0  
**Fecha:** Junio 2025  
**Próxima Actualización:** Septiembre 2025