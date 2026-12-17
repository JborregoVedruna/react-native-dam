/**
 * @fileoverview Panel que muestra los márgenes del área segura en números.
 *
 * `useSafeAreaInsets()` devuelve los cuatro márgenes ({ top, right, bottom,
 * left }) en píxeles independientes de densidad. Se usa cuando hace falta el
 * valor numérico para ajustar un diseño propio (cabecera personalizada, botón
 * flotante, modal…) en lugar del relleno automático de `SafeAreaView`.
 */

import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colores } from '../theme/colores';

/**
 * Tarjeta con los cuatro valores de `useSafeAreaInsets` del dispositivo actual.
 *
 * @returns {JSX.Element} Panel informativo.
 */
export default function InfoAreaSegura() {
  // Paso 1: Leer los márgenes seguros que publica el SafeAreaProvider raíz.
  const insets = useSafeAreaInsets();

  // Paso 2: Preparar las filas a mostrar redondeando a píxeles enteros.
  const filas = [
    { nombre: 'top (arriba)', valor: insets.top },
    { nombre: 'right (derecha)', valor: insets.right },
    { nombre: 'bottom (abajo)', valor: insets.bottom },
    { nombre: 'left (izquierda)', valor: insets.left },
  ];

  return (
    <View style={styles.panel}>
      <Text style={styles.titulo}>Área segura (useSafeAreaInsets)</Text>

      {filas.map((fila) => (
        <View key={fila.nombre} style={styles.fila}>
          <Text style={styles.nombre}>{fila.nombre}</Text>
          <Text style={styles.valor}>{Math.round(fila.valor)} px</Text>
        </View>
      ))}

      <Text style={styles.nota}>
        En web todos valen 0; en un móvil con notch, «top» es mayor que 0 y
        «bottom» reserva la barra de gestos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 420,
    marginTop: 22,
    padding: 16,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 18,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: colores.textoTitulo,
    marginBottom: 10,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  nombre: {
    fontSize: 14,
    color: colores.texto,
  },
  valor: {
    fontSize: 14,
    fontWeight: '700',
    color: colores.acentoFuerte,
  },
  nota: {
    marginTop: 10,
    fontSize: 12,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
});
