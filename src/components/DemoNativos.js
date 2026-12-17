/**
 * @fileoverview Panel de demostración de componentes nativos extra (Tema 9).
 *
 * Aquí se van acumulando los ejemplos de <Button>, <Switch>,
 * <ImageBackground>, <ActivityIndicator>, <StatusBar>, <Modal>,
 * <RefreshControl>, animaciones con Reanimated y gestos con Gesture Handler.
 */

import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  ImageBackground,
  Modal,
  Pressable,
  Switch,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import TarjetaArrastrable from './TarjetaArrastrable';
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

  // Paso 3: Estado de la "petición" simulada para el <ActivityIndicator>.
  const [comprobando, setComprobando] = useState(false);

  // Paso 4: Estado para ocultar la barra de estado del sistema.
  const [ocultarBarra, setOcultarBarra] = useState(false);

  // Paso 5: Visibilidad de la ventana <Modal>.
  const [modalVisible, setModalVisible] = useState(false);

  // Al activar `comprobando`, un temporizador lo apaga a los 1,4 s.
  useEffect(() => {
    if (!comprobando) return undefined;
    const temporizador = setTimeout(() => setComprobando(false), 1400);
    return () => clearTimeout(temporizador);
  }, [comprobando]);

  return (
    <View style={styles.panel}>
      {/* Paso 6: <StatusBar> de expo-status-bar controla la barra del sistema.
          - style="dark" / "light": color de los iconos (hora, batería...).
          - backgroundColor: solo Android (en edge-to-edge puede ignorarse).
          - hidden: oculta la barra por completo. */}
      <StatusBar hidden={ocultarBarra} style="dark" backgroundColor={colores.fondo} />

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

      {/* Paso 5: <ActivityIndicator> es la rueda de carga nativa. Se muestra
          condicionalmente con un estado; `animating` permite pausarla. */}
      <Text style={styles.etiqueta}>4. ActivityIndicator</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setComprobando(true)}
        disabled={comprobando}
        style={({ pressed }) => [
          styles.botonDemo,
          pressed && styles.botonPulsado,
          comprobando && styles.botonDeshabilitado,
        ]}
      >
        <Text style={styles.textoBotonDemo}>Simular carga de 1,4 s</Text>
      </Pressable>
      {comprobando ? (
        <View style={styles.filaIndicador}>
          <ActivityIndicator animating={comprobando} size="large" color={colores.acento} />
          <Text style={styles.resultado}>Comprobando conexión…</Text>
        </View>
      ) : (
        <Text style={styles.resultado}>Sin carga en curso</Text>
      )}

      {/* Paso 7: Switch para ocultar/mostrar la barra de estado. */}
      <Text style={styles.etiqueta}>5. StatusBar</Text>
      <View style={styles.fila}>
        <Text style={styles.resultado}>Ocultar barra de estado: {ocultarBarra ? 'sí' : 'no'}</Text>
        <Switch
          value={ocultarBarra}
          onValueChange={setOcultarBarra}
          trackColor={{ false: colores.borde, true: colores.acentoSuave }}
          thumbColor={ocultarBarra ? colores.acento : colores.superficie}
          accessibilityLabel="Ocultar barra de estado"
        />
      </View>

      {/* Paso 8: <Modal> se coloca por encima de todo el contenido. Necesita
          `visible` y `onRequestClose` (botón físico atrás de Android); no se
          cierra solo, hay que cambiar `visible` a false desde un botón. */}
      <Text style={styles.etiqueta}>6. Modal</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [styles.botonDemo, pressed && styles.botonPulsado]}
      >
        <Text style={styles.textoBotonDemo}>Abrir modal</Text>
      </Pressable>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalFondo}>
          <View style={styles.modalTarjeta}>
            <Text style={styles.modalTitulo}>Ventana modal</Text>
            <Text style={styles.modalTexto}>
              Se dibuja por encima de toda la app con fondo semitransparente.
              Se cierra con los botones o con el botón físico «atrás» de Android.
            </Text>
            <View style={styles.modalBotones}>
              <Button
                title="Aceptar"
                color={colores.acento}
                onPress={() => setModalVisible(false)}
              />
              <Button
                title="Cerrar"
                color={colores.textoSecundario}
                onPress={() => setModalVisible(false)}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Paso 9: Tarjeta con gesto de arrastre (Gesture Handler + Reanimated). */}
      <TarjetaArrastrable />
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
  botonDemo: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colores.acentoSuave,
    borderWidth: 1,
    borderColor: colores.acento,
  },
  botonPulsado: {
    opacity: 0.7,
  },
  botonDeshabilitado: {
    opacity: 0.4,
  },
  textoBotonDemo: {
    fontSize: 14,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
  filaIndicador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalFondo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  modalTarjeta: {
    width: '100%',
    maxWidth: 380,
    padding: 20,
    gap: 12,
    backgroundColor: colores.superficie,
    borderRadius: 18,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: colores.textoTitulo,
  },
  modalTexto: {
    fontSize: 14,
    lineHeight: 20,
    color: colores.texto,
  },
  modalBotones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
});
