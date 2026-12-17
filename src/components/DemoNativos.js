/**
 * @fileoverview Panel de demostración de componentes nativos extra (Tema 9).
 *
 * Aquí se van acumulando los ejemplos de <Button>, <Switch>,
 * <ImageBackground>, <ActivityIndicator>, <StatusBar>, <Modal>,
 * <RefreshControl>, animaciones con Reanimated y gestos con Gesture Handler.
 */

import { useState } from 'react';
import { Button, View, Text, StyleSheet } from 'react-native';
import { colores } from '../theme/colores';

/**
 * Panel con los componentes nativos de demostración.
 *
 * @returns {JSX.Element} Panel de ejemplos.
 */
export default function DemoNativos() {
  // Paso 1: Contador de pulsaciones del <Button> prefabricado.
  const [pulsaciones, setPulsaciones] = useState(0);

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
});
