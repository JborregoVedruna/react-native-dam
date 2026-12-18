/**
 * @fileoverview Layout principal de la app: cabecera con la marca y la
 * navegación, contenido de la pantalla y pie.
 *
 * Equivale a `src/layouts/MainLayout.jsx` de react-dam, donde `<Outlet/>`
 * se sustituye por los `children` que le pasa cada pantalla de `app/`.
 */

import {
  Platform,
  ScrollView,
  RefreshControl,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Link } from 'expo-router';
// OJO: SafeAreaView se importa de react-native-safe-area-context, NO de
// 'react-native' (esa versión está obsoleta y no tiene en cuenta el Android
// edge-to-edge).
import { SafeAreaView } from 'react-native-safe-area-context';
import { colores } from '../theme/colores';
import { sombraSuave } from '../theme/estilosNativos';
import { webData } from '../theme/web';
import { ENLACES_NAVEGACION } from '../data/navegacion';

/**
 * Bordes que protege el layout: arriba (notch / barra de estado) y abajo
 * (barra de gestos). Los laterales no hace falta en vertical.
 *
 * @type {Array<'top' | 'right' | 'bottom' | 'left'>}
 */
const BORDES_SEGUROS = ['top', 'bottom'];

/**
 * Enlaces de la cabecera. En web se pintan en un `<View>` normal para que
 * envuelvan en varias filas como el `<nav>` de react-dam; en móvil se
 * deslizan en horizontal.
 *
 * @returns {JSX.Element} Lista de enlaces.
 */
function EnlacesNav() {
  return ENLACES_NAVEGACION.map((enlace) => (
    <Link key={enlace.href} href={enlace.href} asChild>
      <Pressable
        accessibilityRole="link"
        style={styles.enlace}
        {...webData('enlace-nav')}
      >
        <Text style={styles.textoEnlace} {...webData('enlace-texto')}>
          {enlace.etiqueta}
        </Text>
      </Pressable>
    </Link>
  ));
}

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
  const enWeb = Platform.OS === 'web';

  return (
    <SafeAreaView
      style={styles.contenedor}
      edges={BORDES_SEGUROS}
      {...webData('layout')}
    >
      {/* Cabecera: marca MyApp y navegación (como el <header> original) */}
      <View style={[styles.cabecera, sombraSuave]} {...webData('cabecera')}>
        <Link href="/" asChild>
          <Pressable
            accessibilityRole="link"
            style={styles.marcaEnlace}
            {...webData('marca-enlace')}
          >
            <Text style={styles.marca} {...webData('marca')}>
              MyApp
            </Text>
          </Pressable>
        </Link>

        {enWeb ? (
          <View style={styles.nav} {...webData('nav')}>
            <EnlacesNav />
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nav}
          >
            <EnlacesNav />
          </ScrollView>
        )}
      </View>

      {/* Contenido de la pantalla actual */}
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContenido}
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
          <View style={styles.main} {...webData('main')}>
            {titulo ? (
              <Text style={styles.titulo} {...webData('titulo-pagina')}>
                {titulo}
              </Text>
            ) : null}
            {children}
          </View>
        </ScrollView>
      ) : (
        <View
          style={[styles.main, styles.mainSinScroll]}
          {...webData('main')}
        >
          {titulo ? (
            <Text style={styles.titulo} {...webData('titulo-pagina')}>
              {titulo}
            </Text>
          ) : null}
          {children}
        </View>
      )}

      {/* Pie */}
      <View style={[styles.pie, sombraSuave]} {...webData('pie')}>
        <Text style={styles.textoPie} {...webData('pie-texto')}>
          Derechos reservados..
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    width: '100%',
    backgroundColor:
      Platform.OS === 'web' ? 'transparent' : colores.fondo,
  },
  cabecera: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  marcaEnlace: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  marca: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colores.textoTitulo,
  },
  nav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 2,
  },
  enlace: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  textoEnlace: {
    fontSize: 15,
    fontWeight: '500',
    color: colores.texto,
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContenido: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 28,
  },
  mainSinScroll: {
    flex: 1,
    flexGrow: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 22,
    fontWeight: '600',
    color: colores.textoTitulo,
    textAlign: 'center',
    marginBottom: 16,
  },
  pie: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
    backgroundColor: colores.superficie2,
    alignItems: 'center',
  },
  textoPie: {
    fontSize: 14,
    letterSpacing: 0.4,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
});
