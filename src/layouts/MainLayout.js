/**
 * @fileoverview Layout principal de la app: cabecera con la marca y la
 * navegación, contenido de la pantalla y pie.
 *
 * Equivale a `src/layouts/MainLayout.jsx` de react-dam, donde `<Outlet/>`
 * se sustituye por los `children` que le pasa cada pantalla de `app/`.
 */

import { useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  RefreshControl,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Link, router, usePathname } from 'expo-router';
// OJO: SafeAreaView se importa de react-native-safe-area-context, NO de
// 'react-native' (esa versión está obsoleta y no tiene en cuenta el Android
// edge-to-edge).
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores } from '../theme/colores';
import { ENLACES_NAVEGACION } from '../data/navegacion';

/**
 * Bordes que protege el layout: arriba (notch / barra de estado) y abajo
 * (barra de gestos). Los laterales no hace falta en vertical.
 *
 * @type {Array<'top' | 'right' | 'bottom' | 'left'>}
 */
const BORDES_SEGUROS = ['top', 'bottom'];

/**
 * Marco común de todas las pantallas: cabecera, cuerpo con scroll y pie.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenido de la pantalla.
 * @param {string} [props.titulo] - Título opcional mostrado encima del contenido.
 * @param {boolean} [props.scroll=true] - Envuelve el contenido en un `ScrollView`.
 *   Se pone en `false` cuando la pantalla ya tiene su propia lista con scroll
 *   (por ejemplo un `FlatList`), para no anidar dos listas desplazables.
 * @param {boolean} [props.refrescando=false] - Estado del `RefreshControl`.
 * @param {() => void} [props.onRefrescar] - Acción de "deslizar para
 *   actualizar". Si no se pasa, el ScrollView no lleva RefreshControl.
 * @returns {JSX.Element} Layout con cabecera, cuerpo y pie.
 */
export default function MainLayout({
  children,
  titulo,
  scroll = true,
  refrescando = false,
  onRefrescar,
}) {
  // Paso 1: Ruta actual para resaltar el enlace activo en la navegación.
  const rutaActual = usePathname();

  // Paso 2: Solo mostramos el botón "Atrás" si hay historial (la Stack tiene
  // pantallas previas). `router.canGoBack()` no se puede llamar durante el
  // primer render (en el renderizado estático el router aún no existe), así
  // que lo consultamos en un efecto cada vez que cambia la ruta.
  const [puedeVolver, setPuedeVolver] = useState(false);
  useEffect(() => {
    setPuedeVolver(router.canGoBack());
  }, [rutaActual]);

  return (
    <SafeAreaView style={styles.contenedor} edges={BORDES_SEGUROS}>
      {/* Cabecera: marca y botón de volver atrás */}
      <View style={styles.cabecera}>
        <View style={styles.filaMarca}>
          <Link href="/" asChild>
            <Pressable>
              <Text style={styles.marca}>MyApp</Text>
            </Pressable>
          </Link>
          {puedeVolver ? (
            <Pressable accessibilityRole="button" onPress={() => router.back()}>
              <Text style={styles.volver}>← Atrás</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Navegación: en móvil se desliza en horizontal */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.nav}
        >
          {ENLACES_NAVEGACION.map((enlace) => {
            const activo =
              rutaActual === enlace.href ||
              (enlace.href !== '/' && rutaActual.startsWith(enlace.href.replace(/\/\d+$/, '')));
            return (
              <Link key={enlace.href} href={enlace.href} asChild>
                <Pressable style={styles.enlace}>
                  <Text style={[styles.textoEnlace, activo && styles.textoEnlaceActivo]}>
                    {enlace.etiqueta}
                  </Text>
                </Pressable>
              </Link>
            );
          })}
        </ScrollView>
      </View>

      {/* Contenido de la pantalla actual */}
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.contenido}
          // `handled`: un toque sobre un botón funciona con el teclado abierto
          // (no se gasta solo en cerrar el teclado).
          keyboardShouldPersistTaps="handled"
          // En iOS se puede arrastrar el teclado hacia abajo; en Android/web, on-drag.
          keyboardDismissMode={Platform.select({ ios: 'interactive', default: 'on-drag' })}
          // Deslizar hacia abajo para actualizar (solo móvil; en web no existe).
          // Solo se monta si la pantalla pasa `onRefrescar`.
          refreshControl={
            onRefrescar ? (
              <RefreshControl
                refreshing={refrescando}
                onRefresh={onRefrescar}
                colors={[colores.acento]}
                tintColor={colores.acento}
              />
            ) : undefined
          }
        >
          {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.contenido, styles.contenidoSinScroll]}>
          {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}
          {children}
        </View>
      )}

      {/* Pie */}
      <View style={styles.pie}>
        <Text style={styles.textoPie}>Derechos reservados..</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  cabecera: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  filaMarca: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  marca: {
    fontSize: 18,
    fontWeight: '700',
    color: colores.textoTitulo,
  },
  volver: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  nav: {
    gap: 4,
    paddingVertical: 2,
  },
  enlace: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  textoEnlace: {
    fontSize: 14,
    fontWeight: '500',
    color: colores.texto,
  },
  textoEnlaceActivo: {
    color: colores.acentoFuerte,
    fontWeight: '700',
  },
  contenido: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 28,
  },
  contenidoSinScroll: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: colores.textoTitulo,
    textAlign: 'center',
    marginBottom: 16,
  },
  pie: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
    backgroundColor: colores.superficie2,
    alignItems: 'center',
  },
  textoPie: {
    fontSize: 13,
    letterSpacing: 0.4,
    color: colores.textoSecundario,
  },
});
