/**
 * @fileoverview Layout raíz de la app (`app/_layout.js`).
 *
 * Es el envoltorio común a todas las rutas: monta el `Stack` de Expo Router
 * (pantallas apiladas con botón de volver atrás) y los proveedores globales
 * (`SafeAreaProvider` y `CountProvider`), igual que react-dam envolvía todo
 * con `CountProvider` y `<RouterProvider>`.
 */

import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CountProvider } from '../src/context/CountContext/CountProvider';
import { colores } from '../src/theme/colores';

/**
 * Layout raíz: proveedores + pila de pantallas.
 *
 * @returns {JSX.Element} Árbol raíz de la aplicación.
 */
export default function RootLayout() {
  return (
    // Paso 0: GestureHandlerRootView es obligatorio para que los gestos de
    // react-native-gesture-handler funcionen en toda la app.
    <GestureHandlerRootView style={styles.raiz}>
      {/* Paso 1: SafeAreaProvider da los márgenes seguros del dispositivo a toda la app. */}
      <SafeAreaProvider>
        {/* Paso 2: CountProvider comparte el contador global con todas las pantallas. */}
        <CountProvider>
          <StatusBar style="dark" />
          {/* Paso 3: Stack de Expo Router. Cada pantalla dibuja su propia cabecera
              (MainLayout), por eso ocultamos la cabecera nativa del Stack. */}
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colores.fondo },
            }}
          />
        </CountProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
});
