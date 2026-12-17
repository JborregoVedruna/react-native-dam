/**
 * @fileoverview Pantalla de inicio (`app/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Incluye el panel de área segura
 * (paso 6.2) y un formulario de apunte dentro de `<KeyboardAvoidingView>` para
 * que el teclado virtual no tape el campo (paso 6.3).
 */

import { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
} from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import InfoAreaSegura from '../src/components/InfoAreaSegura';
import useAppState from '../src/customhooks/useAppState';
import { colores } from '../src/theme/colores';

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
 * Ruta `/`: bienvenida, panel de área segura y apunte con teclado controlado.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Estado del apunte escrito en el TextInput.
  const [apunte, setApunte] = useState('');

  // Paso 1b: Estado del ciclo de vida de la app ('active', 'background'...).
  const estadoApp = useAppState();

  return (
    // Paso 2: KeyboardAvoidingView reduce su altura/desplaza el contenido
    // cuando aparece el teclado. En Expo (Android edge-to-edge) se recomienda
    // `behavior="padding"` en ambas plataformas. Si la cabecera nativa
    // estuviera visible, se pasaría su altura en `keyboardVerticalOffset`
    // (useHeaderHeight); aquí `headerShown` es false y MainLayout va dentro.
    <KeyboardAvoidingView style={styles.llave} behavior="padding">
      <MainLayout>
        <Text style={styles.titulo}>BIENVENIDOS A MI PAGINA DE APUNTES</Text>
        <Text style={styles.texto}>
          Clon de react-dam hecho con React Native y Expo Router.
        </Text>

        {/* Paso 3: Platform.OS permite adaptar textos o comportamientos;
            useAppState muestra si la app está en primer plano. */}
        <Text style={styles.plataforma}>
          Plataforma actual: {Platform.OS} · AppState: {estadoApp}
        </Text>

        {/* Paso 4: Campo de texto + cierre explícito del teclado. */}
        <View style={[styles.caja, ESTILOS_PLATAFORMA]}>
          <Text style={styles.etiqueta}>Apunte rápido (Tema 6):</Text>
          <TextInput
            style={styles.input}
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
            style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
          >
            <Text style={styles.textoBoton}>Cerrar teclado</Text>
          </Pressable>
          <Text style={styles.vistaPrevia}>
            {apunte ? `Tu apunte: ${apunte}` : 'Sin apuntes todavía'}
          </Text>
        </View>

        <InfoAreaSegura />
      </MainLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  llave: {
    flex: 1,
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
  plataforma: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  caja: {
    width: '100%',
    maxWidth: 420,
    marginTop: 18,
    padding: 16,
    gap: 10,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
  input: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colores.textoTitulo,
    backgroundColor: colores.superficie2,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
  },
  boton: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colores.acentoSuave,
    borderWidth: 1,
    borderColor: colores.acento,
  },
  botonPulsado: {
    opacity: 0.7,
  },
  textoBoton: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  vistaPrevia: {
    fontSize: 14,
    color: colores.texto,
  },
});
