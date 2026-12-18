/**
 * @fileoverview Contador que lee y escribe el estado global del contexto.
 *
 * Port de `src/components/ContadorGlobal.jsx` de react-dam: dos instancias en
 * pantallas distintas comparten el mismo valor porque lo guarda el Provider,
 * que además lo persiste en AsyncStorage (Tema 4). La interfaz visible es la
 * del original: botones -, valor y +.
 */

import { Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import Tarjeta from './Tarjeta';
import useCount from '../customhooks/useCount';
import { colores } from '../theme/colores';
import { valorContadorNativo } from '../theme/estilosNativos';
import { fuenteMono } from '../theme/tipografia';
import { webData } from '../theme/web';

/**
 * Tarjeta con el contador global y los botones - y +.
 *
 * @returns {JSX.Element} Tarjeta del contador global.
 */
export default function ContadorGlobal() {
  // Paso 1: `useCount` encapsula `useContext(CountContext)` y avisa si se usa
  // fuera del Provider. Mientras AsyncStorage carga se mantiene el 0 inicial
  // sin añadir elementos que no existan en react-dam.
  const { count, setCount } = useCount();

  return (
    <Tarjeta>
      <Boton etiqueta="-" onPress={() => setCount((valor) => valor - 1)} />
      <Text style={[styles.valor, valorContadorNativo]} {...webData('valor')}>
        Valor: {count}
      </Text>
      <Boton etiqueta="+" onPress={() => setCount((valor) => valor + 1)} />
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
