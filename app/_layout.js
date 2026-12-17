/**
 * @fileoverview Layout raíz de la app (`app/_layout.js`).
 *
 * Es el envoltorio común a todas las rutas: monta el `Stack` de Expo Router
 * (pantallas apiladas con botón de volver atrás) y los proveedores globales
 * (`SafeAreaProvider` y `CountProvider`), igual que react-dam envolvía todo
 * con `CountProvider` y `<RouterProvider>`.
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import { CountProvider } from '../src/context/CountContext/CountProvider';
import { colores } from '../src/theme/colores';

/**
 * Layout raíz: proveedores + pila de pantallas.
 *
 * @returns {JSX.Element} Árbol raíz de la aplicación.
 */
export default function RootLayout() {
  return (
    // Paso 1: SafeAreaProvider da los márgenes seguros del dispositivo a toda la app.
    // `initialMetrics` evita un parpadeo en el primer render (esquinas sin recortar)
    // mientras se miden de forma asíncrona las áreas seguras reales.
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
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
  );
}
