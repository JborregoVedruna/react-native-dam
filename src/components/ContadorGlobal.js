/**
 * @fileoverview Contador que lee y escribe el estado global del contexto.
 *
 * Port de `src/components/ContadorGlobal.jsx` de react-dam: dos instancias en
 * pantallas distintas comparten el mismo valor porque lo guarda el Provider.
 */

import { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import { CountContext } from '../context/CountContext/CountContext';
import { colores } from '../theme/colores';

/**
 * Tarjeta con el contador global y los botones - y +.
 *
 * @returns {JSX.Element} Tarjeta del contador global.
 */
export default function ContadorGlobal() {
  // Paso 1: Leer el valor y el setter que publica el Provider en la raíz.
  const { count, setCount } = useContext(CountContext);

  return (
    <View style={styles.tarjeta}>
      <Boton etiqueta="-" onPress={() => setCount(count - 1)} />
      <Text style={styles.valor}>Valor: {count}</Text>
      <Boton etiqueta="+" onPress={() => setCount(count + 1)} />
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
});
