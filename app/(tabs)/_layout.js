/**
 * @fileoverview Layout de las pestañas principales (`app/(tabs)/_layout.js`).
 *
 * Los paréntesis de `(tabs)` agrupan pantallas sin añadir nada a la URL:
 * `app/(tabs)/index.js` sigue siendo `/` y `app/(tabs)/contador/index.js` sigue
 * siendo `/contador`. Dentro se declara `<Tabs>`, que pinta la barra de
 * pestañas inferior para cambiar entre las secciones principales.
 *
 * El `Stack` de la raíz (`app/_layout.js`) sigue envolviendo a estas pestañas,
 * así que las pantallas que no son pestaña (`/contadorglobal/:id`, 404) se
 * apilan encima con su botón de volver atrás.
 */

import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { colores } from '../../src/theme/colores';

/**
 * Icono sencillo de pestaña (un emoji) sin depender de librerías de iconos.
 *
 * @param {object} props
 * @param {string} props.icono - Emoji a mostrar.
 * @param {string} props.color - Color que pasa Expo Router según el estado.
 * @returns {JSX.Element} Texto con el icono.
 */
function IconoPestana({ icono, color }) {
  return <Text style={{ fontSize: 18, color }}>{icono}</Text>;
}

/**
 * Barra de pestañas con Inicio, Contador, Custom y Rick y Morty.
 *
 * @returns {JSX.Element} Navegador Tabs.
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.acentoFuerte,
        tabBarInactiveTintColor: colores.textoSecundario,
        tabBarStyle: {
          backgroundColor: colores.superficie,
          borderTopColor: colores.borde,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <IconoPestana icono="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="contador/index"
        options={{
          title: 'Contador',
          tabBarIcon: ({ color }) => <IconoPestana icono="➕" color={color} />,
        }}
      />
      <Tabs.Screen
        name="contadorcustom"
        options={{
          title: 'Custom',
          tabBarIcon: ({ color }) => <IconoPestana icono="🧮" color={color} />,
        }}
      />
      <Tabs.Screen
        name="rickymorty"
        options={{
          title: 'Rick y Morty',
          tabBarIcon: ({ color }) => <IconoPestana icono="🛸" color={color} />,
        }}
      />
    </Tabs>
  );
}
