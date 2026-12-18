/**
 * @fileoverview Estilos nativos compartidos por las pantallas.
 *
 * En web el aspecto lo define el CSS global de `app/+html.js`; estos estilos
 * solo se aplican en Android/iOS para que las tarjetas, botones y pantallas
 * tengan profundidad, bordes suaves y una jerarquía visual similar a la web.
 */

import { Platform } from 'react-native';
import { colores } from './colores';

/**
 * Sombra de tarjetas grandes (contadores y tarjetas de Rick y Morty).
 * En Android se usa `elevation`; en iOS, las propiedades `shadow*`.
 *
 * @type {object}
 */
export const sombraTarjeta = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
  },
  android: {
    elevation: 6,
  },
  default: {},
});

/**
 * Sombra suave para la cabecera y los botones.
 *
 * @type {object}
 */
export const sombraSuave = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  android: {
    elevation: 3,
  },
  default: {},
});

/**
 * Sombra de las tarjetas hero de Home y 404.
 *
 * @type {object}
 */
export const sombraHeroe = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 26,
  },
  android: {
    elevation: 8,
  },
  default: {},
});

/**
 * Estilo nativo del valor de los contadores: una píldora clara que separa el
 * número de los botones.
 *
 * @type {object}
 */
export const valorContadorNativo = Platform.select({
  ios: {
    backgroundColor: colores.superficie2,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
  },
  android: {
    backgroundColor: colores.superficie2,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
  },
  default: {},
});

/**
 * Estilo nativo de los botones: altura táctil mínima recomendada (44 px) y
 * una sombra suave que los separa de la tarjeta.
 *
 * @type {object}
 */
export const botonNativo = Platform.select({
  ios: {
    minHeight: 44,
    ...sombraSuave,
  },
  android: {
    minHeight: 44,
    elevation: 2,
  },
  default: {},
});

/**
 * Estilo nativo de las tarjetas hero de Home y 404: sombra profunda y borde
 * de acento para que destaquen sobre el fondo.
 *
 * @type {object}
 */
export const heroeNativo = Platform.select({
  ios: {
    borderColor: colores.acentoBorde,
    ...sombraHeroe,
  },
  android: {
    borderColor: colores.acentoBorde,
    elevation: 8,
  },
  default: {},
});

/**
 * Estilo nativo del identificador del contador global: lo resalta sobre el
 * fondo sin cambiar el texto de la pantalla.
 *
 * @type {object}
 */
export const idGlobalNativo = Platform.select({
  ios: {
    color: colores.acentoFuerte,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  android: {
    color: colores.acentoFuerte,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  default: {},
});

/**
 * Estilo nativo de cada tarjeta de la lista de Rick y Morty: borde de acento
 * a la izquierda y una sombra ligera.
 *
 * @type {object}
 */
export const elementoRickNativo = Platform.select({
  ios: {
    borderLeftWidth: 3,
    borderLeftColor: colores.acento,
    ...sombraSuave,
  },
  android: {
    borderLeftWidth: 3,
    borderLeftColor: colores.acento,
    elevation: 3,
  },
  default: {},
});
