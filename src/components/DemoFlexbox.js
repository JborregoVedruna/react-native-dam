/**
 * @fileoverview Demostración de Flexbox y de la escala de estilos en React Native.
 *
 * En la web `display: block` apila en vertical y hay que poner
 * `display: flex; flex-direction: row` para colocar en fila. En React Native
 * TODA `<View>` es Flexbox y su `flexDirection` inicial es `'column'`, así que
 * la columna es el comportamiento por defecto.
 *
 * Todos los tamaños son números puros (sin 'px', 'rem' ni 'em') tomados de
 * `src/theme/espaciado.js`.
 */

import { View, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';
import { espaciado, radio, texto } from '../theme/espaciado';

/**
 * Caja de color con una etiqueta, usada como hijo de los ejemplos.
 *
 * @param {object} props
 * @param {string} props.texto - Etiqueta de la caja.
 * @param {string} [props.fondo=colores.acentoSuave] - Color de fondo.
 * @returns {JSX.Element} Caja con texto centrado.
 */
function Caja({ texto: etiqueta, fondo = colores.acentoSuave }) {
  return (
    <View style={[styles.caja, { backgroundColor: fondo }]}>
      <Text style={styles.textoCaja}>{etiqueta}</Text>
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

      {/* Paso 2: Los estilos no se heredan. El color y el tamaño de letra puestos
          en este <View> NO llegan a los <Text> de dentro: cada uno necesita su
          propio estilo tipográfico. */}
      <Text style={styles.titulo}>Sin herencia de estilos en cascada</Text>
      <View style={styles.cajaHeredable}>
        <Text style={styles.textoSinEstilo}>
          Este Text no tiene estilo: se ve con el color y tamaño por defecto.
        </Text>
        <Text style={styles.textoPropio}>
          Este Text sí define color y fontSize propios.
        </Text>
      </View>
      <Text style={styles.nota}>
        El View tiene color y fontSize, pero el primer Text no los hereda.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 460,
    marginTop: espaciado.xl,
    padding: espaciado.lg,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radio.lg,
  },
  titulo: {
    fontSize: texto.md,
    fontWeight: '700',
    color: colores.textoTitulo,
    marginBottom: espaciado.sm + 2,
  },
  columna: {
    // No se indica flexDirection: por defecto es 'column'.
    gap: espaciado.sm,
  },
  caja: {
    paddingVertical: espaciado.md,
    paddingHorizontal: espaciado.md + 2,
    borderRadius: radio.sm,
    alignItems: 'center',
  },
  textoCaja: {
    fontSize: texto.base,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
  nota: {
    marginTop: espaciado.sm + 2,
    fontSize: texto.sm,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  cajaHeredable: {
    // Estos dos estilos están en el View, NO en los Text hijos.
    color: colores.peligro,
    fontSize: 22,
    gap: espaciado.sm,
    padding: espaciado.md,
    backgroundColor: colores.superficie2,
    borderRadius: radio.sm,
  },
  textoSinEstilo: {
    // Sin color ni fontSize: React Native no hereda del View padre.
    fontWeight: '700',
  },
  textoPropio: {
    fontSize: texto.base,
    fontWeight: '600',
    color: colores.exito,
  },
});
