/**
 * @fileoverview Tipografía compartida de la app.
 */

import { Platform } from 'react-native';

/**
 * Pila de fuentes monoespaciadas equivalente a `var(--mono)` de react-dam.
 * Se usa en los valores de los contadores y en el indicador de página.
 *
 * @type {string}
 */
export const fuenteMono = Platform.select({
  web: "ui-monospace, 'Cascadia Code', Consolas, monospace",
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});
