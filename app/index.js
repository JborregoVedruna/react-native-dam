/**
 * @fileoverview Pantalla de inicio (`app/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Además del mensaje de bienvenida
 * y del `<TextInput>` del paso 2.3, muestra un índice de las secciones de la
 * app agrupadas por categorías con `<SectionList>` (paso 2.5).
 */

import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  SectionList,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import MainLayout from '../src/layouts/MainLayout';
import { colores } from '../src/theme/colores';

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
 * Ruta `/`: mensaje de bienvenida, campo de nombre e índice de secciones.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Estado con el nombre escrito en el TextInput.
  const [nombre, setNombre] = useState('');

  // Paso 2: Cabecera de la lista: saludo y campo de texto.
  const cabecera = (
    <View style={styles.cabecera}>
      <Text style={styles.titulo}>BIENVENIDOS A MI PAGINA DE APUNTES</Text>
      <Text style={styles.texto}>
        Clon de react-dam hecho con React Native y Expo Router.
      </Text>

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
    </View>
  );

  // Paso 3: `<SectionList>` virtualiza los elementos y agrupa por categorías.
  // `scroll={false}` en MainLayout evita anidar dos contenedores con scroll.
  return (
    <MainLayout scroll={false}>
      <SectionList
        style={styles.lista}
        sections={SECCIONES}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={cabecera}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={styles.tituloSeccion}>{section.titulo}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.fila, pressed && styles.filaPulsada]}
            onPress={() => router.push(item.ruta)}
          >
            <Text style={styles.etiqueta}>{item.etiqueta}</Text>
            <Text style={styles.flecha}>›</Text>
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={styles.separador} />}
        contentContainerStyle={styles.contenido}
      />
    </MainLayout>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 18,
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
    marginBottom: 14,
  },
  saludo: {
    fontSize: 17,
    fontWeight: '600',
    color: colores.acentoFuerte,
    textAlign: 'center',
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
  etiqueta: {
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
