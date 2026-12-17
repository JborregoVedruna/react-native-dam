/**
 * @fileoverview Pantalla de inicio (`app/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam.
 */

import { Text, StyleSheet } from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import InfoAreaSegura from '../src/components/InfoAreaSegura';
import { colores } from '../src/theme/colores';

/**
 * Ruta `/`: mensaje de bienvenida.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  return (
    <MainLayout>
      <Text style={styles.titulo}>BIENVENIDOS A MI PAGINA DE APUNTES</Text>
      <Text style={styles.texto}>
        Clon de react-dam hecho con React Native y Expo Router.
      </Text>
      <InfoAreaSegura />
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
});
