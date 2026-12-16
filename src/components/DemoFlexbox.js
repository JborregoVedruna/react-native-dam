/**
 * @fileoverview Demostración de Flexbox en React Native.
 *
 * En la web `display: block` apila en vertical y hay que poner
 * `display: flex; flex-direction: row` para colocar en fila. En React Native
 * TODA `<View>` es Flexbox y su `flexDirection` inicial es `'column'`, así que
 * la columna es el comportamiento por defecto.
 */

import { View, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';

/**
 * Caja de color con una etiqueta, usada como hijo de los ejemplos.
 *
 * @param {object} props
 * @param {string} props.texto - Etiqueta de la caja.
 * @param {string} [props.fondo=colores.acentoSuave] - Color de fondo.
 * @returns {JSX.Element} Caja con texto centrado.
 */
function Caja({ texto, fondo = colores.acentoSuave }) {
  return (
    <View style={[styles.caja, { backgroundColor: fondo }]}>
      <Text style={styles.textoCaja}>{texto}</Text>
    </View>
  );
}

/**
 * Panel con ejemplos visuales de Flexbox.
 *
 * @returns {JSX.Element} Panel de demostración.
 */
export default function DemoFlexbox() {
  return (
    <View style={styles.panel}>
      {/* Paso 1: `<View>` sin flexDirection. Los hijos se apilan en columna,
          porque en React Native el valor por defecto es 'column'. */}
      <Text style={styles.titulo}>Flexbox por defecto: flexDirection 'column'</Text>
      <View style={styles.columna}>
        <Caja texto="Primera caja (arriba)" />
        <Caja texto="Segunda caja (en medio)" />
        <Caja texto="Tercera caja (abajo)" />
      </View>
      <Text style={styles.nota}>
        Sin escribir flexDirection, las tres cajas se apilan en vertical.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 460,
    marginTop: 24,
    padding: 16,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: colores.textoTitulo,
    marginBottom: 10,
  },
  columna: {
    // No se indica flexDirection: por defecto es 'column'.
    gap: 8,
  },
  caja: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoCaja: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
  nota: {
    marginTop: 10,
    fontSize: 13,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
});
