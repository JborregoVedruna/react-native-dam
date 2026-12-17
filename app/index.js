/**
 * @fileoverview Pantalla de inicio (`app/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam. Muestra el panel de componentes
 * nativos del Tema 9 y un ejemplo de "deslizar para actualizar" con
 * `<RefreshControl>` en el `ScrollView` de `MainLayout`.
 */

import { useEffect, useRef, useState } from 'react';
import { Platform, Text, StyleSheet } from 'react-native';
import MainLayout from '../src/layouts/MainLayout';
import Boton from '../src/components/Boton';
import DemoNativos from '../src/components/DemoNativos';
import { colores } from '../src/theme/colores';

/**
 * Ruta `/`: mensaje de bienvenida, ejemplo de RefreshControl y panel Tema 9.
 *
 * @returns {JSX.Element} Pantalla de inicio.
 */
export default function Home() {
  // Paso 1: Estado de la actualización (rueda visible) y hora de la última.
  const [refrescando, setRefrescando] = useState(false);
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null);
  const temporizadorRef = useRef(null);

  // Paso 2: Simula una recarga de 1,2 s. Se guarda el temporizador para
  // cancelarlo si la pantalla se desmonta antes de terminar.
  const onRefrescar = () => {
    if (refrescando) return;
    setRefrescando(true);
    temporizadorRef.current = setTimeout(() => {
      setRefrescando(false);
      setUltimaActualizacion(new Date().toLocaleTimeString());
    }, 1200);
  };

  useEffect(
    () => () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
    },
    [],
  );

  return (
    // Paso 3: `MainLayout` recibe `refrescando` y `onRefrescar` y monta el
    // `<RefreshControl>` en su `ScrollView` (solo si se pasa `onRefrescar`).
    <MainLayout refrescando={refrescando} onRefrescar={onRefrescar}>
      <Text style={styles.titulo}>BIENVENIDOS A MI PAGINA DE APUNTES</Text>
      <Text style={styles.texto}>
        Clon de react-dam hecho con React Native y Expo Router.
      </Text>

      {/* Paso 4: El gesto de deslizar hacia abajo solo existe en móvil. En web
          se ofrece un botón con la misma acción para poder probarlo. */}
      <Text style={styles.estado}>
        {refrescando
          ? 'Actualizando…'
          : ultimaActualizacion
            ? `Última actualización: ${ultimaActualizacion}`
            : 'Desliza hacia abajo para actualizar (o pulsa el botón en web)'}
      </Text>

      {Platform.OS === 'web' ? (
        <Boton
          etiqueta={refrescando ? 'Actualizando…' : 'Actualizar'}
          onPress={onRefrescar}
          disabled={refrescando}
          style={styles.botonActualizar}
        />
      ) : null}

      <DemoNativos />
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: colores.textoTitulo,
    textAlign: 'center',
    marginBottom: 10,
  },
  texto: {
    fontSize: 15,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  estado: {
    marginTop: 12,
    fontSize: 13,
    color: colores.textoSecundario,
    textAlign: 'center',
  },
  botonActualizar: {
    marginTop: 10,
  },
});
