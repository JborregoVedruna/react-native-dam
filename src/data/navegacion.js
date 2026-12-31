/**
 * @fileoverview Datos estáticos de navegación de la app.
 *
 * Vive en `src/data/` (fuera de `app/`) para que Expo Router no lo trate como
 * una ruta: solo los archivos de `app/` se convierten en URL.
 */

/**
 * Accesos principales de la cabecera; los ejemplos concretos se organizan
 * por tema en la página de inicio.
 *
 * @type {Array<{ href: string, etiqueta: string }>}
 */
export const ENLACES_NAVEGACION = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/contador', etiqueta: 'Estado y contadores' },
  { href: '/rickymorty', etiqueta: 'Consumo de APIs' },
];
