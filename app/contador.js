/**
 * @fileoverview Pantalla del contador local (`app/contador.js`, ruta `/contador`).
 */

import { Text, StyleSheet } from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import Contador from '../src/components/Contador';
import { colores } from '../src/theme/colores';

/**
 * Ruta `/contador`: muestra un `Contador` con estado local.
 *
 * @returns {JSX.Element} Pantalla del contador.
 */
export default function ContadorPage() {
  return (
    <MainLayout titulo="Contador">
      {/* `withDec` añade el botón "-" y `children` un texto dentro de la tarjeta */}
      <Contador withDec>
        <Text style={styles.etiqueta}>Contador con estado local (useState)</Text>
      </Contador>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    fontSize: 15,
    fontWeight: '600',
    color: colores.texto,
    textAlign: 'center',
  },
});
