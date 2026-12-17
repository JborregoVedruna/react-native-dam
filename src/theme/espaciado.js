/**
 * @fileoverview Escala de espaciados y radios (números puros, sin unidades).
 *
 * En React Native no se escriben 'px', 'rem' ni 'em': todos los tamaños son
 * números que representan píxeles independientes de densidad (dp en Android,
 * pt en iOS), de modo que se ven proporcionales en cualquier pantalla.
 * Tenerlos centralizados aquí evita números mágicos repetidos.
 */

/** Espaciados en escala de 4. @type {Record<string, number>} */
export const espaciado = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

/** Radios de esquina. @type {Record<string, number>} */
export const radio = {
  sm: 10,
  md: 12,
  lg: 18,
  pill: 999,
};

/** Tamaños de letra. @type {Record<string, number>} */
export const texto = {
  sm: 13,
  base: 14,
  md: 15,
  lg: 18,
  xl: 24,
};
