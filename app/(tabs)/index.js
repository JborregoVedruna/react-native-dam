/**
 * @fileoverview Pantalla de inicio (`app/(tabs)/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Reúne lo hecho en los temas 1 y 2:
 *   - navegación imperativa (`router.push` / `router.back`) y declarativa
 *     (`<Link>`) con el paso de parámetros a `/contadorglobal/[id]` (tema 1);
 *   - campo de nombre con saludo (tema 2) e índice de secciones con
 *     `<SectionList>` agrupado por categorías (paso 2.5).
 */

import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  View,
  Text,
  TextInput,
  Pressable,
  SectionList,
  StyleSheet,
} from 'react-native';
import { Link, router } from 'expo-router';
import MainLayout from '../../src/layouts/MainLayout';
import Boton from '../../src/components/Boton';
import DemoFlexbox from '../../src/components/DemoFlexbox';
import DemoNativos from '../../src/components/DemoNativos';
import InfoAreaSegura from '../../src/components/InfoAreaSegura';
import useAppState from '../../src/customhooks/useAppState';
import { colores } from '../../src/theme/colores';

/**
 * Estilos que solo existen en una plataforma (sombra/elevación).
 *
 * @type {object}
 */
const ESTILOS_PLATAFORMA = Platform.select({
  android: { elevation: 1 },
  ios: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  default: {},
});

/**
 * Secciones de la app para el índice de Home.
 *
 * @type {Array<{ titulo: string, data: Array<{ id: string, etiqueta: string, ruta: string }> }>}
 */
const SECCIONES = [
  {
    titulo: 'Contadores',
    data: [
      { id: 'contador', etiqueta: 'Contador con useState', ruta: '/contador' },
      { id: 'custom', etiqueta: 'Contador con hook propio (useCounter)', ruta: '/contadorcustom' },
      { id: 'global', etiqueta: 'Contador global (useContext)', ruta: '/contadorglobal/1' },
    ],
  },
  {
    titulo: 'Datos y API',
    data: [
      { id: 'rickymorty', etiqueta: 'Lista paginada de Rick y Morty', ruta: '/rickymorty' },
    ],
  },
  {
    titulo: 'Navegación',
    data: [
      { id: '404', etiqueta: 'Probar una ruta inexistente (404)', ruta: '/ruta-que-no-existe' },
    ],
  },
];

/**
 * Ruta `/`: bienvenida, ejemplos de navegación, saludo y secciones de la app.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Id que se enviará como parámetro a la ruta dinámica /contadorglobal/[id].
  const [idGlobal, setIdGlobal] = useState('1');

  // Paso 2: Estado con el nombre escrito en el TextInput.
  const [nombre, setNombre] = useState('');

  // Paso 2b: Estado del apunte escrito en el TextInput del Tema 6.
  const [apunte, setApunte] = useState('');

  // Paso 2c: Estado del ciclo de vida de la app ('active', 'background'...).
  const estadoApp = useAppState();

  // Paso 2d: «Deslizar para actualizar» del Tema 9.7: rueda visible y hora de
  // la última actualización. `onRefrescar` simula una recarga de 1,2 s.
  const [refrescando, setRefrescando] = useState(false);
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null);
  const temporizadorRef = useRef(null);

  const onRefrescar = () => {
    if (refrescando) return;
    setRefrescando(true);
    temporizadorRef.current = setTimeout(() => {
      setRefrescando(false);
      setUltimaActualizacion(new Date().toLocaleTimeString());
    }, 1200);
  };

  useEffect(
    () => () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
    },
    [],
  );

  // Paso 3: Navegar con parámetros usando la forma objeto de router.push().
  const irAContadorGlobal = () => {
    router.push({
      pathname: '/contadorglobal/[id]',
      params: { id: idGlobal.trim() || '1' },
    });
  };

  // Paso 4: Cabecera de la lista: bienvenida, navegación, nombre y saludo.
  const cabecera = (
    <View style={styles.cabecera}>
      <Text style={styles.titulo}>BIENVENIDOS A MI PAGINA DE APUNTES</Text>
      <Text style={styles.texto}>
        Clon de react-dam hecho con React Native y Expo Router.
      </Text>

      <View style={styles.acciones}>
        {/* Navegación imperativa: se ejecuta al pulsar */}
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
          onPress={() => router.push('/contador')}
        >
          <Text style={styles.textoBoton}>Ir al contador (router.push)</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
          onPress={() => router.back()}
        >
          <Text style={styles.textoBoton}>Volver a la pantalla anterior (router.back)</Text>
        </Pressable>

        {/* Navegación declarativa: <Link> se comporta como un enlace */}
        <Link href="/rickymorty" asChild>
          <Pressable
            accessibilityRole="link"
            style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
          >
            <Text style={styles.textoBoton}>Ir a Rick y Morty (&lt;Link&gt;)</Text>
          </Pressable>
        </Link>

        {/* Parámetros de ruta: id + botón que navega a /contadorglobal/<id> */}
        <View style={styles.filaParametro}>
          <Text style={styles.etiqueta}>Id del contador global:</Text>
          <TextInput
            style={styles.inputId}
            value={idGlobal}
            onChangeText={setIdGlobal}
            placeholder="1"
            keyboardType="numeric"
            accessibilityLabel="Id del contador global"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
          onPress={irAContadorGlobal}
        >
          <Text style={styles.textoBoton}>
            Ir a /contadorglobal/{idGlobal.trim() || '1'} (con params)
          </Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
        placeholder="Escribe tu nombre"
        placeholderTextColor={colores.textoSecundario}
        autoCapitalize="words"
        accessibilityLabel="Tu nombre"
      />

      <Text style={styles.saludo}>
        {nombre.trim() ? `Hola, ${nombre.trim()} 👋` : 'Escribe tu nombre para saludarte'}
      </Text>

      {/* Paso 4b: Platform.OS y AppState (Temas 6.3 y 6.4). */}
      <Text style={styles.plataforma}>
        Plataforma actual: {Platform.OS} · AppState: {estadoApp}
      </Text>

      {/* Paso 4c: Campo de apunte + cierre explícito del teclado (Tema 6). */}
      <View style={[styles.caja, ESTILOS_PLATAFORMA]}>
        <Text style={styles.etiquetaCaja}>Apunte rápido (Tema 6):</Text>
        <TextInput
          style={styles.inputApunte}
          value={apunte}
          onChangeText={setApunte}
          placeholder="Escribe un apunte..."
          placeholderTextColor={colores.textoSecundario}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
          accessibilityLabel="Apunte"
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => Keyboard.dismiss()}
          style={({ pressed }) => [styles.botonCerrar, pressed && styles.botonCerrarPulsado]}
        >
          <Text style={styles.textoBotonCerrar}>Cerrar teclado</Text>
        </Pressable>
        <Text style={styles.vistaPrevia}>
          {apunte ? `Tu apunte: ${apunte}` : 'Sin apuntes todavía'}
        </Text>
      </View>

      {/* Panel con los márgenes seguros reales (Tema 6.2). */}
      <InfoAreaSegura />

      {/* Tema 9.7: estado de la actualización y botón equivalente en web,
          porque el gesto de deslizar no existe en el navegador. */}
      <Text style={styles.estadoActualizacion}>
        {refrescando
          ? 'Actualizando…'
          : ultimaActualizacion
            ? `Última actualización: ${ultimaActualizacion}`
            : 'Desliza hacia abajo para actualizar (o pulsa el botón en web)'}
      </Text>
      {Platform.OS === 'web' ? (
        <Boton
          etiqueta={refrescando ? 'Actualizando…' : 'Actualizar'}
          onPress={onRefrescar}
          disabled={refrescando}
          style={styles.botonActualizar}
        />
      ) : null}

      {/* Demo de Flexbox y espaciados (Tema 3) */}
      <DemoFlexbox />
    </View>
  );

  // Paso 5: `<SectionList>` virtualiza los elementos y agrupa por categorías.
  // `scroll={false}` en MainLayout evita anidar dos contenedores con scroll.
  // `KeyboardAvoidingView` evita que el teclado tape los campos (Tema 6).
  return (
    <KeyboardAvoidingView style={styles.llave} behavior="padding">
      <MainLayout scroll={false}>
        <SectionList
          style={styles.lista}
          sections={SECCIONES}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={cabecera}
          // Tema 9.7: como Home usa su propia SectionList (scroll={false} en
          // MainLayout), el RefreshControl se pasa directamente a la lista.
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={onRefrescar}
              colors={[colores.acento]}
              tintColor={colores.acento}
            />
          }
          // Panel de componentes nativos del Tema 9 al final del índice.
          ListFooterComponent={<DemoNativos />}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          renderSectionHeader={({ section }) => (
            <Text style={styles.tituloSeccion}>{section.titulo}</Text>
          )}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.fila, pressed && styles.filaPulsada]}
              onPress={() => router.push(item.ruta)}
            >
              <Text style={styles.etiquetaFila}>{item.etiqueta}</Text>
              <Text style={styles.flecha}>›</Text>
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={styles.separador} />}
          contentContainerStyle={styles.contenido}
        />
      </MainLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  llave: {
    flex: 1,
  },
  lista: {
    width: '100%',
    maxWidth: 460,
  },
  contenido: {
    paddingVertical: 8,
  },
  cabecera: {
    alignItems: 'center',
    marginBottom: 18,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: colores.textoTitulo,
    textAlign: 'center',
    marginBottom: 10,
  },
  texto: {
    fontSize: 15,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  acciones: {
    marginTop: 22,
    gap: 10,
    alignItems: 'center',
    width: '100%',
  },
  boton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.acento,
  },
  botonPulsado: {
    backgroundColor: colores.acentoSuave,
  },
  textoBoton: {
    fontSize: 15,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  filaParametro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  etiqueta: {
    fontSize: 14,
    color: colores.texto,
  },
  inputId: {
    width: 64,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 15,
    textAlign: 'center',
    color: colores.textoTitulo,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colores.textoTitulo,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
    marginTop: 18,
    marginBottom: 14,
  },
  saludo: {
    fontSize: 17,
    fontWeight: '600',
    color: colores.acentoFuerte,
    textAlign: 'center',
  },
  plataforma: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  caja: {
    width: '100%',
    marginTop: 18,
    padding: 16,
    gap: 10,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
  etiquetaCaja: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
  inputApunte: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colores.textoTitulo,
    backgroundColor: colores.superficie2,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
  },
  botonCerrar: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colores.acentoSuave,
    borderWidth: 1,
    borderColor: colores.acento,
  },
  botonCerrarPulsado: {
    opacity: 0.7,
  },
  textoBotonCerrar: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  vistaPrevia: {
    fontSize: 14,
    color: colores.texto,
  },
  estadoActualizacion: {
    marginTop: 12,
    fontSize: 13,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  botonActualizar: {
    marginTop: 10,
  },
  tituloSeccion: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colores.textoSecundario,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
  },
  filaPulsada: {
    backgroundColor: colores.acentoSuave,
    borderColor: colores.acento,
  },
  etiquetaFila: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
  flecha: {
    fontSize: 20,
    color: colores.acentoFuerte,
    marginLeft: 8,
  },
  separador: {
    height: 8,
  },
});
