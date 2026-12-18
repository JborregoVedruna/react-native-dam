/**
 * @fileoverview Pantalla 404 (`app/+not-found.js`).
 *
 * Expo Router usa `+not-found` para cualquier URL que no coincide con ninguna
 * ruta, igual que la entrada `path: '*'` de react-dam. Solo muestra el título
 * de error dentro de la tarjeta grande, como `NotFoundPage.jsx`.
 */

import { Text, StyleSheet } from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import { colores } from '../src/theme/colores';
import { heroeNativo } from '../src/theme/estilosNativos';
import { webData } from '../src/theme/web';

/**
 * Ruta comodín: mensaje de error 404.
 *
 * @returns {JSX.Element} Pantalla 404.
 */
export default function NotFoundPage() {
  return (
    <MainLayout>
      <Text style={[styles.titulo, heroeNativo]} {...webData('hero')}>
        ERROR 404
      </Text>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  titulo: {
    width: '100%',
    maxWidth: 660,
    paddingVertical: 36,
    paddingHorizontal: 32,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
    overflow: 'hidden',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '600',
    letterSpacing: -0.5,
    color: colores.textoTitulo,
    textAlign: 'center',
  },
});
