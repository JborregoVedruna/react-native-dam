/**
 * @fileoverview Layout raíz de la app (`app/_layout.js`).
 *
 * Es el envoltorio común a todas las rutas: monta el `Stack` de Expo Router
 * (pantallas apiladas con botón de volver atrás) y los proveedores globales
 * (`SafeAreaProvider`, `CountProvider` y `QueryClientProvider`), igual que
 * react-dam envolvía todo con `CountProvider` y `<RouterProvider>`.
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CountProvider } from '../src/context/CountContext/CountProvider';
import { colores } from '../src/theme/colores';

/**
 * Cliente de TanStack Query: caché compartida por toda la app.
 *
 * Se crea UNA sola vez, fuera del componente. Si se creara dentro de
 * `RootLayout`, cada render generaría un cliente nuevo y la caché se perdería.
 *
 * @type {QueryClient}
 */
const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // reintenta una vez si falla la red
      staleTime: 60 * 1000, // 1 minuto con los datos considerados frescos
      refetchOnWindowFocus: false, // no recarga al volver a la pestaña (web)
    },
  },
});

/**
 * Layout raíz: proveedores + pila de pantallas.
 *
 * @returns {JSX.Element} Árbol raíz de la aplicación.
 */
export default function RootLayout() {
  return (
    // Paso 1: SafeAreaProvider da los márgenes seguros del dispositivo a toda la app.
    <SafeAreaProvider>
      {/* Paso 2: QueryClientProvider comparte la caché de peticiones con todas las pantallas. */}
      <QueryClientProvider client={clienteConsultas}>
        {/* Paso 3: CountProvider comparte el contador global con todas las pantallas. */}
        <CountProvider>
          <StatusBar style="dark" />
          {/* Paso 4: Stack de Expo Router. Cada pantalla dibuja su propia cabecera
              (MainLayout), por eso ocultamos la cabecera nativa del Stack. */}
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colores.fondo },
            }}
          />
        </CountProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
