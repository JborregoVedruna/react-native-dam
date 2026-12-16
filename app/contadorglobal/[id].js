/**
 * @fileoverview Pantalla del contador global con parámetro de ruta
 * (`app/contadorglobal/[id].js`, ruta `/contadorglobal/1`, `/contadorglobal/2`...).
 *
 * Clon de `src/pages/ContadorGlobalPage.jsx` de react-dam: la web leía el `:id`
 * con `useParams()` y aquí se lee con `useLocalSearchParams()`.
 */

import { Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import MainLayout from '../../src/layouts/MainLayout';
import ContadorGlobal from '../../src/components/ContadorGlobal';
import { colores } from '../../src/theme/colores';

/**
 * Ruta `/contadorglobal/:id`: muestra el id recibido y el contador global.
 *
 * @returns {JSX.Element} Pantalla del contador global.
 */
export default function ContadorGlobalPage() {
  // Paso 1: Leer el segmento dinámico [id] de la URL. Siempre llega como string.
  const { id } = useLocalSearchParams();

  return (
    <MainLayout titulo="Contador global">
      <Text style={styles.id}>Este es el contador con id: {id}</Text>
      <ContadorGlobal />
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  id: {
    fontSize: 16,
    fontWeight: '600',
    color: colores.texto,
    marginBottom: 14,
    textAlign: 'center',
  },
});
