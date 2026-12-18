/**
 * @fileoverview Pantalla de inicio (`app/(tabs)/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam: solo muestra el título de
 * bienvenida dentro de la tarjeta grande centrada. La navegación está en la
 * cabecera de `MainLayout`, igual que en el proyecto original.
 */

import { Text, StyleSheet } from 'react-native';
import MainLayout from '../../src/layouts/MainLayout';
import { colores } from '../../src/theme/colores';
import { heroeNativo } from '../../src/theme/estilosNativos';
import { webData } from '../../src/theme/web';

/**
 * Ruta `/`: bienvenida a la página de apuntes.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  return (
    <MainLayout>
      <Text style={[styles.titulo, heroeNativo]} {...webData('hero')}>
        BIENVENIDOS A MI PAGINA DE APUNTES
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
