/**
 * @fileoverview Contador con estado local (`useState`).
 *
 * Es el port a React Native de `src/components/Contador.jsx` de react-dam:
 * mismas props (`children`, `withDec`, `initialValue`) y mismo comportamiento
 * (el valor se pinta en verde si es par y en rojo si es impar).
 */

import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import { colores } from '../theme/colores';

/**
 * Tarjeta con un contador y botones para incrementar (y opcionalmente decrementar).
 *
 * @param {object} props
 * @param {React.ReactNode} [props.children] - Contenido extra dentro de la tarjeta.
 * @param {boolean} [props.withDec=false] - Muestra el botón de decremento.
 * @param {number} [props.initialValue=0] - Valor inicial del contador.
 * @returns {JSX.Element} Tarjeta del contador.
 */
export default function Contador({ children, withDec = false, initialValue = 0 }) {
  // Paso 1: Estado local del contador, igual que en la versión web.
  const [count, setCount] = useState(initialValue);

  // Paso 2: Color del valor según sea par (verde) o impar (rojo).
  const color = count % 2 === 0 ? colores.exito : colores.peligro;

  return (
    <View style={styles.tarjeta}>
      {children ? <View style={styles.hijos}>{children}</View> : null}

      {withDec ? (
        <Boton etiqueta="-" onPress={() => setCount((valor) => valor - 1)} />
      ) : null}

      <Text style={[styles.valor, { color }]}>Valor: {count}</Text>

      <Boton etiqueta="+" onPress={() => setCount((valor) => valor + 1)} />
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
  hijos: {
    width: '100%',
    marginBottom: 6,
    alignItems: 'center',
  },
  valor: {
    minWidth: 90,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
  },
});
