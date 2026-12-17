/**
 * @fileoverview Adapta `dist/` (salida de `expo export --platform web`) para
 * publicarlo en GitHub Pages.
 *
 * Expo Router exporta `ruta.html` y deja los assets dentro de `_expo/`. GitHub
 * Pages necesita además:
 *   1. `.nojekyll`: sin este archivo, Jekyll ignora las carpetas que empiezan
 *      por `_` (como `_expo/`) y la página sale en blanco.
 *   2. `404.html`: copia de `+not-found.html` para rutas desconocidas.
 *   3. URL "bonitas": cada `ruta.html` se duplica en `ruta/index.html`, porque
 *      Pages sirve `/contador` desde `contador/index.html`.
 *   4. Rutas dinámicas: `contadorglobal/[id].html` se duplica para los ids que
 *      enlaza el menú de la app (`/contadorglobal/1` y `/contadorglobal/2`).
 *
 * Uso: `npm run build:web:pages` (lo ejecuta el workflow de GitHub Actions).
 */

const fs = require('fs');
const path = require('path');

const DIST = path.resolve(__dirname, '..', 'dist');

/**
 * Lista recursivamente los `.html` de una carpeta, con rutas relativas con `/`.
 *
 * @param {string} dir - Carpeta a recorrer.
 * @param {string} [relativa=''] - Prefijo relativo para la recursión.
 * @param {string[]} [encontrados=[]] - Acumulador de resultados.
 * @returns {string[]} Rutas relativas de los HTML encontrados.
 */
function listarHtml(dir, relativa = '', encontrados = []) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const absoluta = path.join(dir, entrada.name);
    const rel = relativa ? `${relativa}/${entrada.name}` : entrada.name;
    if (entrada.isDirectory()) {
      listarHtml(absoluta, rel, encontrados);
    } else if (entrada.name.endsWith('.html')) {
      encontrados.push(rel);
    }
  }
  return encontrados;
}

/**
 * Copia un HTML de `dist/` a otra ruta relativa dentro de `dist/`.
 *
 * @param {string} origenRel - Ruta relativa de origen.
 * @param {string} destinoRel - Ruta relativa de destino.
 * @returns {void}
 */
function copiarHtml(origenRel, destinoRel) {
  const origen = path.join(DIST, origenRel);
  const destino = path.join(DIST, destinoRel);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origen, destino);
  console.log(`  ${origenRel} -> ${destinoRel}`);
}

function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('No existe dist/index.html. Ejecuta antes: npm run build:web');
    process.exit(1);
  }

  console.log('Adaptando dist/ para GitHub Pages...');

  // 1) .nojekyll: evita que Jekyll ignore `_expo/`.
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

  // 2) 404.html: página de +not-found para rutas que no existen en Pages.
  if (fs.existsSync(path.join(DIST, '+not-found.html'))) {
    copiarHtml('+not-found.html', '404.html');
  }

  // 3) URLs bonitas: contador.html -> contador/index.html.
  const html = listarHtml(DIST);
  for (const archivo of html) {
    const base = path.basename(archivo);
    if (
      base === 'index.html' ||
      base === '404.html' ||
      base === '+not-found.html' ||
      base === '_sitemap.html'
    ) {
      continue;
    }
    if (base.includes('[')) continue; // Las dinámicas se tratan en el paso 4.

    const sinExtension = archivo.replace(/\.html$/, '');
    copiarHtml(archivo, `${sinExtension}/index.html`);
  }

  // 4) Ruta dinámica /contadorglobal/[id]: ids que enlaza el menú.
  const dinamica = html.find((archivo) => archivo.endsWith('[id].html'));
  if (dinamica) {
    for (const id of ['1', '2']) {
      copiarHtml(dinamica, `contadorglobal/${id}/index.html`);
    }
  }

  console.log(
    'Listo: dist/ preparado para GitHub Pages (.nojekyll, 404.html y rutas en carpetas).',
  );
}

main();
