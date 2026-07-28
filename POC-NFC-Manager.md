# POC: Implementación de react-native-nfc-manager

## Objetivo

Validar la viabilidad de la librería `react-native-nfc-manager` (v3.17.2) para la lectura de tags NFC en una aplicación React Native (v0.86.0), cubriendo tanto la plataforma Android como iOS. Este proof of concept (POC) tiene como finalidad:

- Verificar que el dispositivo cuente con hardware NFC y que esté activado.
- Escanear tags NFC con tecnología NDEF y obtener su identificador.
- Identificar las diferencias de comportamiento entre Android e iOS.
- Evaluar la experiencia de usuario (UX) durante el escaneo en ambas plataformas.

---

## Propuesta de integración

El siguiente diagrama de flujo ilustra el proceso de integración y ejecución de la lectura NFC dentro de la aplicación:

```
                        ┌─────────────────┐
                        │   Inicio de la  │
                        │   aplicación    │
                        └────────┬────────┘
                                 │
                                 ▼
                    ┌────────────────────────┐
                    │  ¿El dispositivo       │
                    │  soporta NFC?          │
                    │  (NfcManager           │
                    │   .isSupported())      │
                    └────────┬───────────────┘
                             │
                    ┌────────┴────────┐
                    │ No              │ Sí
                    ▼                 ▼
            ┌──────────────┐   ┌──────────────────┐
            │ Mostrar      │   │ NfcManager       │
            │ mensaje:     │   │ .start()         │
            │ "NFC no      │   │ (inicializar)    │
            │  soportado"  │   └────────┬─────────┘
            └──────────────┘            │
                                        ▼
                            ┌────────────────────────┐
                            │  ¿NFC está activado?   │
                            │  (NfcManager           │
                            │   .isEnabled())        │
                            └────────┬───────────────┘
                                     │
                            ┌────────┴────────┐
                            │ No              │ Sí
                            ▼                 ▼
                    ┌──────────────┐   ┌──────────────────┐
                    │ Mostrar      │   │  Pantalla        │
                    │ pantalla     │   │  principal       │
                    │ para activar │   │  (botón Scan)    │
                    │ NFC + botón  │   └────────┬─────────┘
                    │ "Check Again"│            │
                    └──────────────┘            ▼
                                    ┌────────────────────────┐
                                    │  Usuario presiona      │
                                    │  "Scan a Tag"          │
                                    └────────┬───────────────┘
                                             │
                                             ▼
                                    ┌────────────────────────┐
                                    │  ¿Es Android?          │
                                    └────────┬───────────────┘
                                        │         │
                                   Sí   │         │ No (iOS)
                                        ▼         ▼
                                ┌──────────┐  ┌──────────────┐
                                │ Mostrar  │  │ iOS muestra  │
                                │ Android  │  │ UI nativa    │
                                │ Prompt   │  │ de escaneo   │
                                │ personal │  └──────┬───────┘
                                └─────┬────┘         │
                                      │              │
                                      └──────┬───────┘
                                             │
                                             ▼
                                ┌────────────────────────┐
                                │  NfcManager            │
                                │  .requestTechnology    │
                                │  (NfcTech.Ndef)        │
                                └────────┬───────────────┘
                                         │
                                         ▼
                                ┌────────────────────────┐
                                │  NfcManager.getTag()   │
                                │  → Obtener tag.id      │
                                └────────┬───────────────┘
                                         │
                                         ▼
                                ┌────────────────────────┐
                                │  Guardar tag en estado │
                                │  + incrementar contador│
                                └────────┬───────────────┘
                                         │
                                         ▼
                                ┌────────────────────────┐
                                │  NfcManager            │
                                │  .cancelTechnology     │
                                │  Request()             │
                                │  (detener escaneo)     │
                                └────────┬───────────────┘
                                         │
                                         ▼
                                ┌────────────────────────┐
                                │  Cerrar Android Prompt │
                                │  (si aplica)           │
                                └────────────────────────┘
```

### Descripción del flujo

1. **Inicio de la aplicación** — Al montar el componente, se ejecuta un `useEffect` que verifica el soporte NFC del dispositivo.
2. **Verificación de soporte** — Se llama a `NfcManager.isSupported()`. Si el dispositivo no soporta NFC, se muestra un mensaje y se detiene el flujo.
3. **Inicialización** — Si hay soporte, se llama a `NfcManager.start()` para inicializar el manager.
4. **Verificación de NFC activo** — Se llama a `NfcManager.isEnabled()`. Si NFC está desactivado, se ofrece al usuario un botón para ir a la configuración de NFC y otro para re-verificar.
5. **Escaneo de tag** — El usuario presiona "Scan a Tag". En Android se muestra un prompt personalizado; en iOS se muestra la UI nativa del sistema.
6. **Lectura del tag** — Se solicita la tecnología NDEF con `requestTechnology` y se obtiene el tag con `getTag()`. Se guarda el `tag.id` en el estado.
7. **Finalización** — Se cancela la solicitud de tecnología con `cancelTechnologyRequest()` y se cierra el prompt de Android.

---

## Configuración

### Instalación de dependencias

```bash
# Instalar la librería
yarn add react-native-nfc-manager

# Instalar pods (solo iOS)
cd ios && pod install
```

### Configuración Android

#### Permisos en `AndroidManifest.xml`

Agregar el permiso de NFC en `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.NFC" />
```

> **Opcional:** Para que la app solo aparezca en Google Play para dispositivos con NFC, descomentar:
> ```xml
> <uses-feature android:name="android.hardware.nfc" android:required="true" />
> ```

### Configuración iOS

1. Crear/actualizar la identidad de la aplicación con la capacidad NFC (*NFC Tag Reading*).
2. En Xcode, cambiar la identidad de la aplicación a la creada en el paso 1 si es necesario.
3. En Xcode, asegurarse de seleccionar el equipo correcto en la sección **Signing & Capabilities**.
4. Agregar la capacidad NFC haciendo clic en **+ Capability** (*Near Field Communication Tag Reading*). Esto generará un archivo de entitlements.
5. Editar el `Info.plist` y agregar la capacidad *Privacy - NFC Scan Usage Description*.

### Verificar si el dispositivo soporta NFC

```typescript
const isSupported = await NfcManager.isSupported();
```

Si `isSupported` es `true`, se inicializa el manager:

```typescript
if (isSupported) {
  await NfcManager.start();
}
```

### Verificar si NFC está activado

```typescript
const isEnabled = await NfcManager.isEnabled();
```

Si NFC no está activado, se puede redirigir al usuario a la configuración de NFC:

```typescript
NfcManager.goToNfcSetting();
```

### Código completo de verificación al iniciar la app

```typescript
useEffect(() => {
  const checkNFC = async () => {
    const isSupported = await NfcManager.isSupported();
    if (isSupported) {
      await NfcManager.start();
      const isEnabled = await NfcManager.isEnabled();
      setHasNFCEnabled(isEnabled);
    }
    setHasNFC(isSupported);
  };
  checkNFC();
}, []);
```

### Método de escaneo de tags NFC

```typescript
async function readNdef() {
  try {
    if (Platform.OS === 'android') {
      promptRef.current?.setIsVisible(true);
      promptRef.current?.setHintText('Hold your phone close to the tag');
    }
    // Registrar el tag NFC con tecnología NDEF
    await NfcManager.requestTechnology(NfcTech.Ndef);
    // El objeto tag resuelto contiene la propiedad `ndefMessage`
    const tag = await NfcManager.getTag();
    console.warn('Tag found', tag);
    setListOfTags(prev => {
      if (tag?.id) {
        return [...prev, tag.id];
      }
      return prev;
    });
    setCounter(prev => prev + 1);
  } catch (ex) {
    console.warn('Oops!', ex);
  } finally {
    // Detener el escaneo NFC
    NfcManager.cancelTechnologyRequest();
    promptRef.current?.setIsVisible(false);
  }
}
```

### Cancelar escaneo manualmente

```typescript
const handleCancelPress = () => {
  NfcManager.cancelTechnologyRequest();
};
```

### Prompt personalizado para Android

Dado que Android no cuenta con una UI nativa de escaneo, se implementa un componente `AndroidPrompt` usando `Modal`:

```typescript
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { forwardRef, useState, useEffect } from 'react';

type AndroidPromptProps = {
  onCancelPress: () => void;
};

export const AndroidPrompt = forwardRef(
  ({ onCancelPress }: AndroidPromptProps, ref) => {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [hintText, setHintText] = useState<string>('');

    const handleCancel = () => {
      setIsVisible(false);
      setHintText('');
      onCancelPress();
    };

    useEffect(() => {
      if (ref) {
        (ref as any).current = {
          setIsVisible,
          setHintText,
        };
      }
    }, [ref]);

    return (
      <Modal visible={isVisible} transparent={true}>
        <View style={styles.content}>
          <View style={[styles.backdrop, StyleSheet.absoluteFill]} />
          <View style={styles.prompt}>
            <Text style={styles.hint}>
              {hintText || 'Hold your phone close to the tag'}
            </Text>
            <TouchableOpacity style={styles.btn} onPress={handleCancel}>
              <Text>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  },
);
```

---

## Conclusiones

### Diferencias entre Android e iOS

| Aspecto | Android | iOS |
|---|---|---|
| **Estado del NFC manager** | Puede ser desactivado por el usuario; es necesario verificar con `isEnabled()` antes de usarlo. | Siempre está activado; no requiere verificación de estado. |
| **UI de escaneo** | No incluye una UI nativa de escaneo. Es necesario implementar un componente personalizado (como `AndroidPrompt`) para indicar al usuario que el escaneo está en curso. | Incluye una UI nativa de escaneo del sistema, pero no es personalizable. |
| **Configuración** | Permiso en `AndroidManifest.xml`. | Entitlements en Xcode + `Info.plist` con descripción de uso. |

### Viabilidad de la librería

- `react-native-nfc-manager` cumple con los requisitos básicos para lectura de tags NFC en ambas plataformas.
- La API es clara y permite verificar soporte, estado, iniciar el manager, solicitar tecnologías específicas (NDEF) y obtener la información del tag.
- El manejo de errores es adecuado: se capturan excepciones durante el escaneo y se garantiza la cancelación de la solicitud en el bloque `finally`.

### Consideraciones de UX

- **Android:** Al no contar con una UI nativa de escaneo, se recomienda implementar un prompt personalizado que indique al usuario que acerque el dispositivo al tag. Este POC incluye un componente `AndroidPrompt` básico que puede servir como punto de partida.
- **iOS:** La UI nativa del sistema es funcional pero no personalizable, lo que puede limitar la consistencia visual con el resto de la aplicación.
- En ambos casos, se recomienda manejar correctamente los estados de error y proporcionar retroalimentación clara al usuario cuando el escaneo falla o se cancela.
