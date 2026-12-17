/**
 * @fileoverview Pantalla de inicio (`app/(tabs)/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Además del mensaje de bienvenida
 * muestra las dos formas de navegar con Expo Router:
 *   - imperativa: `router.push()` y `router.back()` desde un `onPress`;
 *   - declarativa: el componente `<Link>`.
 * Y un campo para enviar parámetros a `/contadorglobal/[id]`.
 */

import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Link, router } from 'expo-router';
import MainLayout from '../../src/layouts/MainLayout';
import { colores } from '../../src/theme/colores';

/**
 * Ruta `/`: mensaje de bienvenida y botones de navegación de ejemplo.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Id que se enviará como parámetro a la ruta dinámica /contadorglobal/[id].
  const [idGlobal, setIdGlobal] = useState('1');

  // Paso 2: Navegar con parámetros usando la forma objeto de router.push().
  const irAContadorGlobal = () => {
    router.push({
      pathname: '/contadorglobal/[id]',
      params: { id: idGlobal.trim() || '1' },
    });
  };

  return (
    <MainLayout>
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
            style={styles.input}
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
    </MainLayout>
  );
}

const styles = StyleSheet.create({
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
  input: {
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
});
