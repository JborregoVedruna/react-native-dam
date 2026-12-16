/**
 * @fileoverview Contador que usa el hook personalizado `useCounter`.
 *
 * Port de `src/components/ContadorCustom.jsx` de react-dam: la lógica del
 * contador vive en el hook y el componente solo pinta botones y valor.
 */

import { View, Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import useCounter from '../customhooks/useCounter';
import { colores } from '../theme/colores';

/**
 * Tarjeta con los botones -, + y reset gestionados por `useCounter`.
 *
 * @param {object} props
 * @param {number} [props.initialValue=0] - Valor inicial del contador.
 * @returns {JSX.Element} Tarjeta del contador personalizado.
 */
export default function ContadorCustom({ initialValue = 0 }) {
  // Paso 1: El hook devuelve el valor y las tres acciones.
  const [count, increment, decrement, reset] = useCounter(initialValue);

  return (
    <View style={styles.tarjeta}>
      <Boton etiqueta="-" onPress={decrement} />
      <Text style={styles.valor}>Valor: {count}</Text>
      <Boton etiqueta="+" onPress={increment} />
      <Boton etiqueta="reset" onPress={reset} style={styles.reset} />
    </View>
  );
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
  valor: {
    minWidth: 90,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: colores.textoTitulo,
  },
  reset: {
    width: '100%',
  },
});
