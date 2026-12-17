/**
 * @fileoverview Tarjeta arrastrable con react-native-gesture-handler + Reanimated.
 *
 * `Gesture.Pan()` reconoce el arrastre del dedo/ratón y sus callbacks
 * (`onUpdate`, `onEnd`) se ejecutan como worklets en el hilo de UI. El
 * desplazamiento se guarda en shared values y una tarjeta `Animated.View` lo
 * aplica con `useAnimatedStyle`. Al soltar, `withSpring(0)` la devuelve a su
 * posición original.
 *
 * Requiere que la raíz de la app esté envuelta en `<GestureHandlerRootView>`
 * (está en `app/_layout.js`).
 */

import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colores } from '../theme/colores';

/**
 * Tarjeta que se puede arrastrar en horizontal y vuelve a su sitio al soltar.
 *
 * @returns {JSX.Element} Tarjeta con gesto de arrastre.
 */
export default function TarjetaArrastrable() {
  // Paso 1: Desplazamiento horizontal actual (shared value).
  const desplazamientoX = useSharedValue(0);

  // Paso 2: Gesto de arrastre (Pan). `activeOffsetX` exige moverse al menos
  // 12 px en horizontal para activarse, así no compite con el scroll vertical.
  // En `onUpdate` se sigue el dedo con `changeX` (incremental) y en `onEnd`
  // se vuelve al centro con un muelle.
  const arrastre = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((evento) => {
      desplazamientoX.value += evento.changeX;
    })
    .onEnd(() => {
      desplazamientoX.value = withSpring(0, { damping: 14, stiffness: 160 });
    });

  // Paso 3: Estilo animado que traslada la tarjeta en horizontal.
  const estiloArrastre = useAnimatedStyle(() => ({
    transform: [{ translateX: desplazamientoX.value }],
  }));

  return (
    <View style={styles.zona}>
      <Text style={styles.etiqueta}>7. Gesture Handler + Reanimated</Text>
      <GestureDetector gesture={arrastre}>
        <Animated.View style={[styles.tarjeta, estiloArrastre]}>
          <Text style={styles.titulo}>Arrástrame</Text>
          <Text style={styles.texto}>Desliza en horizontal y suéltame</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  zona: {
    gap: 10,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.texto,
  },
  tarjeta: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: colores.acentoSuave,
    borderWidth: 1,
    borderColor: colores.acento,
    borderRadius: 14,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colores.acentoFuerte,
  },
  texto: {
    marginTop: 4,
    fontSize: 12,
    color: colores.texto,
  },
});
