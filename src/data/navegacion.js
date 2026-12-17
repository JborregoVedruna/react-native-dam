/**
 * @fileoverview Datos estáticos de navegación de la app.
 *
 * Vive en `src/data/` (fuera de `app/`) para que Expo Router no lo trate como
 * una ruta: solo los archivos de `app/` se convierten en URL.
 */

/**
 * Enlaces de la barra de navegación (el mismo menú que react-dam).
 *
 * @type {Array<{ href: string, etiqueta: string }>}
 */
export const ENLACES_NAVEGACION = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/contador', etiqueta: 'Contador' },
  { href: '/rickymorty', etiqueta: 'Rick y Morty' },
  { href: '/contadorglobal/1', etiqueta: 'Contador global 1' },
  { href: '/contadorglobal/2', etiqueta: 'Contador global 2' },
  { href: '/contadorcustom', etiqueta: 'Contador custom' },
];
