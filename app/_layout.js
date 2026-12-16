/**
 * @fileoverview Layout raíz de la app (`app/_layout.js`).
 *
 * Es el envoltorio común a todas las rutas: no es una pantalla ni tiene URL
 * propia. Monta el `Stack` de Expo Router (pantallas apiladas con cabecera y
 * botón de volver atrás) y los proveedores globales (`SafeAreaProvider` y
 * `CountProvider`), igual que react-dam envolvía todo con `CountProvider` y
 * `<RouterProvider>`.
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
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
    // Paso 1: SafeAreaProvider da los márgenes seguros del dispositivo a toda la app.
    <SafeAreaProvider>
      {/* Paso 2: CountProvider comparte el contador global con todas las pantallas. */}
      <CountProvider>
        <StatusBar style="dark" />
        {/* Paso 3: Stack de Expo Router. Cada pantalla dibuja su propia cabecera
            (MainLayout), por eso ocultamos la cabecera nativa del Stack; aun así
            registramos cada pantalla con su título por si se activa más adelante. */}
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colores.fondo },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Inicio' }} />
          <Stack.Screen name="contador/index" options={{ title: 'Contador' }} />
          <Stack.Screen name="contadorcustom" options={{ title: 'Contador custom' }} />
          <Stack.Screen
            name="contadorglobal/[id]"
            options={{ title: 'Contador global' }}
          />
          <Stack.Screen name="rickymorty" options={{ title: 'Rick y Morty' }} />
          <Stack.Screen name="+not-found" options={{ title: 'Página no encontrada' }} />
        </Stack>
      </CountProvider>
    </SafeAreaProvider>
  );
}
