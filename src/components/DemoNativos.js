/**
 * @fileoverview Panel de demostración de componentes nativos extra (Tema 9).
 *
 * Aquí se van acumulando los ejemplos de <Button>, <Switch>,
 * <ImageBackground>, <ActivityIndicator>, <StatusBar>, <Modal>,
 * <RefreshControl>, animaciones con Reanimated y gestos con Gesture Handler.
 */

import { useState } from 'react';
import { Button, ImageBackground, Switch, View, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';

/**
 * Panel con los componentes nativos de demostración.
 *
 * @returns {JSX.Element} Panel de ejemplos.
 */
export default function DemoNativos() {
  // Paso 1: Contador de pulsaciones del <Button> prefabricado.
  const [pulsaciones, setPulsaciones] = useState(0);

  // Paso 2: Estado controlado del <Switch> (interruptor booleano).
  const [modoRepaso, setModoRepaso] = useState(false);

  return (
    <View style={styles.panel}>
      <Text style={styles.titulo}>Componentes nativos (Tema 9)</Text>

      {/* Paso 2: <Button> es el botón prefabricado: solo title, onPress,
          color y disabled. No admite estilos propios. */}
      <Text style={styles.etiqueta}>1. Button prefabricado</Text>
      <Button
        title="Aceptar"
        color={colores.acento}
        onPress={() => setPulsaciones((valor) => valor + 1)}
      />
      <Text style={styles.resultado}>Pulsaciones: {pulsaciones}</Text>

      {/* Paso 3: <Switch> = interruptor booleano controlado con `value` y
          `onValueChange`. Admite trackColor, thumbColor y disabled. */}
      <Text style={styles.etiqueta}>2. Switch (interruptor booleano)</Text>
      <View style={styles.fila}>
        <Text style={styles.resultado}>Modo repaso: {modoRepaso ? 'activado' : 'desactivado'}</Text>
        <Switch
          value={modoRepaso}
          onValueChange={setModoRepaso}
          trackColor={{ false: colores.borde, true: colores.acentoSuave }}
          thumbColor={modoRepaso ? colores.acento : colores.superficie}
          accessibilityLabel="Modo repaso"
        />
      </View>
      {modoRepaso ? (
        <Text style={styles.nota}>
          Repasa los temas 0 a 9 antes del examen.
        </Text>
      ) : null}

      {/* Paso 4: <ImageBackground> = background-image de CSS. La imagen
          necesita tamaño (style con height/ancho o flex: 1) y el contenido
          se escribe como hijos. `imageStyle` estiliza solo la imagen. */}
      <Text style={styles.etiqueta}>3. ImageBackground</Text>
      <ImageBackground
        source={require('../../assets/icon.png')}
        style={styles.fondo}
        imageStyle={styles.fondoImagen}
        resizeMode="cover"
      >
        <View style={styles.fondoCapa}>
          <Text style={styles.fondoTexto}>Apuntes de React Native</Text>
          <Text style={styles.fondoSubtitulo}>
            Imagen de fondo con contenido encima
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 460,
    marginTop: 22,
    padding: 16,
    gap: 10,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colores.textoTitulo,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.texto,
  },
  resultado: {
    fontSize: 14,
    color: colores.textoSecundario,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nota: {
    fontSize: 13,
    color: colores.acentoFuerte,
  },
  fondo: {
    width: '100%',
    height: 140,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fondoImagen: {
    borderRadius: 14,
  },
  fondoCapa: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    padding: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  fondoTexto: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  fondoSubtitulo: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
  },
});
