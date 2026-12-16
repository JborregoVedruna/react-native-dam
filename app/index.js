/**
 * @fileoverview Pantalla de inicio (`app/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Incluye un `<TextInput>` para
 * mostrar el equivalente nativo a `<input type="text" />`.
 */

import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import { colores } from '../src/theme/colores';

/**
 * Ruta `/`: mensaje de bienvenida con un campo de texto para el nombre.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Estado con el nombre escrito en el TextInput.
  const [nombre, setNombre] = useState('');

  return (
    <MainLayout titulo="BIENVENIDOS A MI PAGINA DE APUNTES">
      <Text style={styles.texto}>
        Clon de react-dam hecho con React Native y Expo Router.
      </Text>

      {/* Paso 2: TextInput usa onChangeText, que entrega el string directamente
          (no `onChange` con `e.target.value` como en la web). */}
      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
        placeholder="Escribe tu nombre"
        placeholderTextColor={colores.textoSecundario}
        autoCapitalize="words"
        accessibilityLabel="Tu nombre"
      />

      {/* Paso 3: Todo texto va dentro de <Text>, también las variables. */}
      <Text style={styles.saludo}>
        {nombre.trim() ? `Hola, ${nombre.trim()} 👋` : 'Escribe tu nombre para saludarte'}
      </Text>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  texto: {
    fontSize: 15,
    color: colores.textoSecundario,
    textAlign: 'center',
    marginBottom: 18,
  },
  input: {
    width: '100%',
    maxWidth: 320,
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
});
