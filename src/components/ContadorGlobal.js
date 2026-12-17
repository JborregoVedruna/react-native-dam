/**
 * @fileoverview Contador que lee y escribe el estado global del contexto.
 *
 * Port de `src/components/ContadorGlobal.jsx` de react-dam: dos instancias en
 * pantallas distintas comparten el mismo valor porque lo guarda el Provider,
 * que además lo persiste en AsyncStorage (Tema 4).
 */

import { Text, StyleSheet } from 'react-native';
import Boton from './Boton';
import Tarjeta from './Tarjeta';
import useCount from '../customhooks/useCount';
import { colores } from '../theme/colores';

/**
 * Tarjeta con el contador global, los botones - y + y el de reiniciar.
 *
 * @returns {JSX.Element} Tarjeta del contador global.
 */
export default function ContadorGlobal() {
  // Paso 1: `useCount` encapsula `useContext(CountContext)` y avisa si se usa
  // fuera del Provider. `reiniciar` borra también el valor guardado.
  const { count, setCount, reiniciar, cargando } = useCount();

  // Paso 2: Mientras se lee AsyncStorage se muestra un aviso (evita parpadeos).
  if (cargando) {
    return (
      <Tarjeta>
        <Text style={styles.cargando}>Cargando contador guardado…</Text>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta>
      <Boton etiqueta="-" onPress={() => setCount((valor) => valor - 1)} />
      <Text style={styles.valor}>Valor: {count}</Text>
      <Boton etiqueta="+" onPress={() => setCount((valor) => valor + 1)} />
      <Boton
        etiqueta="Reiniciar y borrar guardado"
        onPress={reiniciar}
        style={styles.reiniciar}
      />
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  valor: {
    minWidth: 90,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: colores.textoTitulo,
  },
  reiniciar: {
    width: '100%',
  },
  cargando: {
    fontSize: 15,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
});
