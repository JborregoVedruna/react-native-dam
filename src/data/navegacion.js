/**
 * @fileoverview Datos estáticos de navegación de la app.
 *
 * Vive en `src/data/` (fuera de `app/`) para que Expo Router no lo trate como
 * una ruta: solo los archivos de `app/` se convierten en URL.
 */

/**
 * Enlaces de la cabecera, con los mismos textos y orden que react-dam.
 * El regreso al inicio se hace pulsando la marca "MyApp".
 *
 * @type {Array<{ href: string, etiqueta: string }>}
 */
export const ENLACES_NAVEGACION = [
  { href: '/contador', etiqueta: 'Contador' },
  { href: '/rickymorty', etiqueta: 'RickYMorty' },
  { href: '/contadorglobal/1', etiqueta: 'Contador Global 1' },
  { href: '/contadorglobal/2', etiqueta: 'Contador Global 2' },
  { href: '/contadorcustom', etiqueta: 'Contador Custom' },
];
