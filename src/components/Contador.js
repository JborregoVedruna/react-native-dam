/**
 * @fileoverview Contador con estado local (`useState`) y animación con Reanimated.
 *
 * Es el port a React Native de `src/components/Contador.jsx` de react-dam:
 * mismas props (`children`, `withDec`, `initialValue`) y mismo comportamiento
 * (el valor se pinta en verde si es par y en rojo si es impar). Desde el
 * Tema 9 el número hace un pequeño rebote al cambiar usando
 * `react-native-reanimated` (animaciones en el hilo nativo).
 */

import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Boton from './Boton';
import Tarjeta from './Tarjeta';
import { colores } from '../theme/colores';
import { valorContadorNativo } from '../theme/estilosNativos';
import { fuenteMono } from '../theme/tipografia';
import { webData } from '../theme/web';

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

  // Paso 2: Valores compartidos (shared values) de la animación: escala y
  // desplazamiento vertical del número.
  const escala = useSharedValue(1);
  const desplazamientoY = useSharedValue(0);
  const esPrimerRender = useRef(true);

  // Paso 3: Cada cambio de `count` lanza un rebote: crece y sube un poco y
  // luego vuelve a su sitio con un muelle. Se salta el montaje inicial.
  useEffect(() => {
    if (esPrimerRender.current) {
      esPrimerRender.current = false;
      return;
    }

    escala.value = withSequence(
      withTiming(1.25, { duration: 120 }),
      withSpring(1, { damping: 10, stiffness: 180 }),
    );
    desplazamientoY.value = withSequence(
      withTiming(-8, { duration: 120 }),
      withSpring(0, { damping: 12, stiffness: 180 }),
    );
  }, [count, escala, desplazamientoY]);

  // Paso 4: Estilo animado que lee los shared values en el hilo nativo.
  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ translateY: desplazamientoY.value }, { scale: escala.value }],
  }));

  // Paso 5: Color del valor según sea par (verde) o impar (rojo).
  const color = count % 2 === 0 ? colores.exito : colores.peligro;

  // Paso 6: `<View>` actúa de contenedor (antes `<div>`) y `<Text>` de texto
  // (antes `<span>`); el botón `+` siempre está y `-` solo con `withDec`.
  return (
    <Tarjeta>
      {children}

      {withDec ? (
        <Boton etiqueta="-" onPress={() => setCount((valor) => valor - 1)} />
      ) : null}

      <Animated.Text
        style={[styles.valor, valorContadorNativo, { color }, estiloAnimado]}
        {...webData('valor')}
      >
        Valor: {count}
      </Animated.Text>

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
  },
});
