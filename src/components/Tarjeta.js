/**
 * @fileoverview Tarjeta reutilizable: un `<View>` con borde y fondo.
 *
 * Sustituye al `<div style={{border: 'solid 1px black'}}>` que repetían los
 * contadores de react-dam. En React Native el contenedor universal es `<View>`
 * (ya trae `display: 'flex'` y, en móvil, `flexDirection: 'column'`).
 */

import { View, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';

/**
 * Caja con borde redondeado que centra su contenido en fila.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenido de la tarjeta.
 * @param {object} [props.style] - Estilos extra para el contenedor.
 * @returns {JSX.Element} Contenedor con estilo de tarjeta.
 */
export default function Tarjeta({ children, style }) {
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    maxWidth: 460,
    paddingVertical: 18,
    paddingHorizontal: 22,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
});
