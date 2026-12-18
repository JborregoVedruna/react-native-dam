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
import { idGlobalNativo } from '../../src/theme/estilosNativos';
import { webData } from '../../src/theme/web';

/**
 * Ruta `/contadorglobal/:id`: muestra el id recibido y el contador global.
 *
 * @returns {JSX.Element} Pantalla del contador global.
 */
export default function ContadorGlobalPage() {
  // Paso 1: Leer el segmento dinámico [id] de la URL. Siempre llega como string.
  const { id } = useLocalSearchParams();

  return (
    <MainLayout>
      <Text style={[styles.id, idGlobalNativo]} {...webData('global-id')}>
        Este es el contador con id: {id}
      </Text>
      <ContadorGlobal />
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  id: {
    width: '100%',
    marginBottom: 4,
    fontSize: 20,
    fontWeight: '500',
    lineHeight: 24,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
});
