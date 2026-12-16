/**
 * @fileoverview Botón reutilizable de la app.
 *
 * En la web de react-dam se usaba `<button>`; en React Native el equivalente
 * con estilos propios es `<Pressable>` con un `<Text>` dentro.
 */

import { Pressable, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';

/**
 * Botón con texto centrado y efecto visual al pulsarlo.
 *
 * @param {object} props
 * @param {string} props.etiqueta - Texto visible del botón.
 * @param {() => void} props.onPress - Acción al pulsar.
 * @param {boolean} [props.disabled=false] - Deshabilita el botón.
 * @param {object} [props.style] - Estilos extra para el contenedor.
 * @returns {JSX.Element} Botón pulsable.
 */
export default function Boton({ etiqueta, onPress, disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        pressed && !disabled && styles.botonPulsado,
        disabled && styles.botonDeshabilitado,
        style,
      ]}
    >
      <Text style={styles.texto}>{etiqueta}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minWidth: 46,
    height: 42,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 999,
  },
  botonPulsado: {
    backgroundColor: colores.acentoSuave,
    borderColor: colores.acento,
  },
  botonDeshabilitado: {
    opacity: 0.4,
  },
  texto: {
    fontSize: 15,
    fontWeight: '600',
    color: colores.textoTitulo,
  },
});
