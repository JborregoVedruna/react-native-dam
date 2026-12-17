/**
 * @fileoverview Utilidades de estilos exclusivas de la versión web.
 */

import { Platform } from 'react-native';

/**
 * Devuelve `{ dataSet: { [nombre]: 'true' } }` en web y `{}` en móvil.
 *
 * React Native Web convierte `dataSet` en atributos `data-*` del DOM, que el
 * CSS global de `app/+html.js` usa para aplicar hover, degradados, sombras y
 * animaciones sin afectar a Android/iOS.
 *
 * @param {string} nombre - Nombre del atributo (sin el prefijo `data-`).
 * @returns {object} Props extra para un componente de React Native.
 */
export function webData(nombre) {
  return Platform.OS === 'web' ? { dataSet: { [nombre]: 'true' } } : {};
}
