/**
 * @fileoverview Contador que usa el hook personalizado `useCounter`.
 *
 * Port de `src/components/ContadorCustom.jsx` de react-dam: la lógica del
 * contador vive en el hook y el componente solo pinta botones y valor.
 */

import { Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import Tarjeta from './Tarjeta';
import useCounter from '../customhooks/useCounter';
import { colores } from '../theme/colores';
import { valorContadorNativo } from '../theme/estilosNativos';
import { fuenteMono } from '../theme/tipografia';
import { webData } from '../theme/web';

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
    <Tarjeta>
      <Boton etiqueta="-" onPress={decrement} />
      <Text style={[styles.valor, valorContadorNativo]} {...webData('valor')}>
        Valor: {count}
      </Text>
      <Boton etiqueta="+" onPress={increment} />
      <Boton etiqueta="reset" onPress={reset} />
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  valor: {
    minWidth: 90,
    paddingVertical: 4,
    paddingHorizontal: 6,
    textAlign: 'center',
    fontFamily: fuenteMono,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 38,
    letterSpacing: -0.24,
    color: colores.texto,
  },
});
