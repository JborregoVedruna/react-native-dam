/**
 * @fileoverview Layout raíz de la app (`app/_layout.js`).
 *
 * Es el envoltorio común a todas las rutas: no es una pantalla ni tiene URL
 * propia. Monta el `Stack` de Expo Router (pantallas apiladas con cabecera y
 * botón de volver atrás) y los proveedores globales (`GestureHandlerRootView`,
 * `SafeAreaProvider`, `QueryClientProvider` y `CountProvider`), igual que
 * react-dam envolvía todo con `CountProvider` y `<RouterProvider>`.
 */

import 'react-native-gesture-handler';
import { Platform, StyleSheet } from 'react-native';
import { Stack, ThemeProvider, DefaultTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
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
 * Tema de navegación. En web el fondo es transparente para que se vea el marco
 * blanco de `#root` sobre el fondo con degradados de react-dam.
 *
 * @type {typeof DefaultTheme}
 */
const temaNavegacion = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colores.acento,
    background: Platform.OS === 'web' ? 'transparent' : colores.fondo,
    card: Platform.OS === 'web' ? 'transparent' : colores.superficie,
    text: colores.textoTitulo,
    border: colores.borde,
    notification: colores.acento,
  },
};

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
      {/* Paso 1: SafeAreaProvider da los márgenes seguros del dispositivo a toda la app.
          `initialMetrics` evita un parpadeo en el primer render (esquinas sin recortar)
          mientras se miden de forma asíncrona las áreas seguras reales. */}
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        {/* Paso 2: QueryClientProvider comparte la caché de peticiones con todas las pantallas. */}
        <QueryClientProvider client={clienteConsultas}>
          {/* Paso 3: CountProvider comparte el contador global con todas las pantallas. */}
          <CountProvider>
            <ThemeProvider value={temaNavegacion}>
              <StatusBar style="dark" />
              {/* Paso 4: Stack de Expo Router. La pantalla "(tabs)" agrupa las secciones
                  principales; el resto de rutas se apilan encima. Cada pantalla dibuja su
                  propia cabecera (MainLayout), por eso ocultamos la cabecera nativa. */}
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: {
                    backgroundColor:
                      Platform.OS === 'web' ? 'transparent' : colores.fondo,
                  },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ title: 'Inicio' }} />
                <Stack.Screen
                  name="contadorglobal/[id]"
                  options={{ title: 'Contador global' }}
                />
                <Stack.Screen
                  name="+not-found"
                  options={{ title: 'Página no encontrada' }}
                />
              </Stack>
            </ThemeProvider>
          </CountProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
});
