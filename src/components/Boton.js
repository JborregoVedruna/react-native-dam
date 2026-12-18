/**
 * @fileoverview Botón reutilizable de la app.
 *
 * En la web de react-dam se usaba `<button onClick>`; en React Native el
 * equivalente con estilos propios es `<Pressable onPress>`:
 *   - `style` admite una función `({ pressed }) => estilo` para el feedback
 *     visual al pulsar;
 *   - `android_ripple` pinta la onda Material en Android;
 *   - `hitSlop` amplía la zona táctil sin agrandar el botón.
 *
 * En web el CSS global de `app/+html.js` añade hover, foco, active y el tamaño
 * exacto de los botones de react-dam.
 */

import { Pressable, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';
import { botonNativo } from '../theme/estilosNativos';
import { webData } from '../theme/web';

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
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      // En Android, onda de tinta al pulsar (equivalente Material del :active web).
      android_ripple={{ color: colores.acentoSuave, borderless: false }}
      // Amplía el área táctil 8 px por cada lado sin cambiar el tamaño visual.
      hitSlop={8}
      // `style` como función: recibe `{ pressed }` y devuelve los estilos.
      style={({ pressed }) => [
        styles.boton,
        botonNativo,
        pressed && !disabled && styles.botonPulsado,
        disabled && styles.botonDeshabilitado,
        style,
      ]}
      {...webData('boton')}
    >
      <Text style={styles.texto} {...webData('boton-texto')}>
        {etiqueta}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.bordeFuerte,
    borderRadius: 999,
    overflow: 'hidden',
  },
  botonPulsado: {
    backgroundColor: colores.acentoSuave,
    borderColor: colores.acento,
  },
  botonDeshabilitado: {
    opacity: 0.4,
  },
  texto: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 16,
    color: colores.textoTitulo,
  },
});
