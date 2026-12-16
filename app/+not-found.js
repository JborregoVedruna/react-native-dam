/**
 * @fileoverview Pantalla 404 (`app/+not-found.js`).
 *
 * Expo Router usa `+not-found` para cualquier URL que no coincide con ninguna
 * ruta, igual que la entrada `path: '*'` de react-dam.
 */

import { Pressable, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import MainLayout from '../src/layouts/MainLayout';
import { colores } from '../src/theme/colores';

/**
 * Ruta comodín: mensaje de error 404 y enlace a la portada.
 *
 * @returns {JSX.Element} Pantalla 404.
 */
export default function NotFoundPage() {
  return (
    <MainLayout>
      <Text style={styles.titulo}>ERROR 404</Text>
      <Text style={styles.texto}>La ruta que buscas no existe.</Text>
      <Link href="/" asChild>
        <Pressable>
          <Text style={styles.enlace}>Volver al inicio</Text>
        </Pressable>
      </Link>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: colores.textoTitulo,
    marginBottom: 8,
  },
  texto: {
    fontSize: 15,
    color: colores.textoSecundario,
    marginBottom: 16,
    textAlign: 'center',
  },
  enlace: {
    fontSize: 15,
    fontWeight: '600',
    color: colores.acentoFuerte,
  },
});
