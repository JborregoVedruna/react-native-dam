/**
 * @fileoverview Documento HTML raíz de la versión web (`app/+html.js`).
 *
 * Solo se ejecuta en Node durante la exportación estática y envuelve todas las
 * rutas de `app/`. Aquí se carga el CSS global que reproduce el aspecto de
 * react-dam (fondo con degradados, marco centrado, hover, animaciones...)
 * porque React Native Web no permite `:hover`, `::after` ni `clamp()` desde
 * `StyleSheet.create`. El resto de estilos siguen en cada componente.
 */

import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';

/**
 * CSS global equivalente al de `src/index.css` y `src/App.css` de react-dam.
 *
 * Los selectores `[data-...]` apuntan a atributos que ponen los componentes
 * con `webData(...)` (solo en web).
 *
 * @type {string}
 */
const cssGlobal = `
/* =========================================================
   1. Tokens de diseño (mismos que react-dam)
   ========================================================= */
:root {
  --text: #4b5563;
  --text-h: #0f172a;
  --text-muted: #6b7280;

  --bg: #eceef6;
  --surface: #ffffff;
  --surface-2: #f6f6fb;
  --border: #e4e4ee;
  --border-strong: #cfcee0;
  --code-bg: #f4f3ec;

  --accent: #7c3aed;
  --accent-2: #06b6d4;
  --accent-strong: #6d28d9;
  --accent-bg: rgba(124, 58, 237, 0.1);
  --accent-border: rgba(124, 58, 237, 0.35);

  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
  --shadow:
    0 18px 40px -24px rgba(15, 23, 42, 0.35),
    0 6px 16px -10px rgba(15, 23, 42, 0.18);
  --ring: 0 0 0 4px var(--accent-bg);

  --radius: 12px;
  --radius-lg: 18px;
  --sans: system-ui, 'Segoe UI', Roboto, sans-serif;
  --heading: system-ui, 'Segoe UI', Roboto, sans-serif;
  --mono: ui-monospace, 'Cascadia Code', Consolas, monospace;

  font: 17px/1.6 var(--sans);
  letter-spacing: 0.01em;
  color-scheme: light dark;
  color: var(--text);
  background-color: var(--bg);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-tap-highlight-color: transparent;
}

@media (max-width: 1024px) {
  :root {
    font-size: 16px;
  }
}

/* Tema oscuro del sistema (mismos tokens que react-dam) */
@media (prefers-color-scheme: dark) {
  :root {
    --text: #a1a7b8;
    --text-h: #f4f5f9;
    --text-muted: #8b91a3;
    --bg: #0a0c12;
    --surface: #14161f;
    --surface-2: #191c26;
    --border: #262a37;
    --border-strong: #343949;
    --code-bg: #1f2028;
    --accent: #a78bfa;
    --accent-2: #22d3ee;
    --accent-strong: #c4b5fd;
    --accent-bg: rgba(167, 139, 250, 0.16);
    --accent-border: rgba(167, 139, 250, 0.45);
    --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.5);
    --shadow:
      0 18px 40px -24px rgba(0, 0, 0, 0.8),
      0 6px 16px -10px rgba(0, 0, 0, 0.6);
  }
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
}

body {
  min-height: 100svh;
  overflow: hidden;
  background-color: var(--bg);
  background-image:
    radial-gradient(900px 520px at 8% -12%, var(--accent-bg), transparent 70%),
    radial-gradient(720px 420px at 102% -6%, rgba(6, 182, 212, 0.12), transparent 70%);
  background-attachment: fixed;
  color: var(--text);
  font-family: var(--sans);
  line-height: 1.6;
}

/* Textos de React Native Web: mismo interlineado que el body de react-dam */
div[dir='auto'] {
  line-height: 1.6;
}

::selection {
  background: var(--accent);
  color: #fff;
}

::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--border-strong);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: content-box;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--accent);
  background-clip: content-box;
}

/* =========================================================
   2. Marco raíz (#root centrado de react-dam)
   ========================================================= */
#root {
  width: 1126px;
  max-width: 100%;
  height: 100%;
  min-height: 100svh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  text-align: center;
  background-color: var(--surface);
  border-left: 1px solid var(--border);
  border-right: 1px solid var(--border);
  box-shadow: var(--shadow);
  overflow: hidden;
}

#root > div {
  width: 100%;
  min-height: 0;
}

/* =========================================================
   3. Cabecera, marca y navegación
   ========================================================= */
[data-layout='true'] {
  width: 100%;
  background-color: transparent !important;
}

[data-cabecera='true'] {
  flex: none;
  width: 100%;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px 24px !important;
  padding: 13px clamp(16px, 3vw, 30px) !important;
  background-color: rgba(255, 255, 255, 0.82) !important;
  -webkit-backdrop-filter: saturate(160%) blur(14px);
  backdrop-filter: saturate(160%) blur(14px);
  border-bottom: 1px solid var(--border) !important;
  z-index: 20;
}

[data-marca-enlace='true'] {
  display: inline-flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 4px 2px !important;
  text-decoration: none !important;
  cursor: pointer;
}

[data-marca-enlace='true']::before {
  content: '';
  width: 12px;
  height: 12px;
  flex: none;
  border-radius: 4px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 0 0 4px var(--accent-bg);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

[data-marca='true'] {
  font-family: var(--sans) !important;
  font-size: 1.08rem !important;
  font-weight: 700 !important;
  line-height: 1.6 !important;
  letter-spacing: -0.02em !important;
  color: var(--text-h) !important;
  text-decoration: none !important;
  transition: color 0.18s ease;
}

[data-marca-enlace='true']:hover [data-marca='true'] {
  color: var(--accent-strong) !important;
}

[data-marca-enlace='true']:hover::before {
  transform: rotate(45deg) scale(1.06);
}

[data-marca-enlace='true']:focus-visible,
[data-enlace-nav='true']:focus-visible {
  outline: none;
}

[data-marca-enlace='true']:focus-visible {
  border-radius: 8px;
  box-shadow: var(--ring);
}

[data-nav='true'] {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: center;
  gap: 2px !important;
}

[data-enlace-nav='true'] {
  display: inline-flex !important;
  align-items: center !important;
  padding: 7px 14px !important;
  border-radius: 999px !important;
  text-decoration: none !important;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

[data-enlace-texto='true'] {
  font-family: var(--sans) !important;
  font-size: 0.9rem !important;
  font-weight: 500 !important;
  line-height: 1.6 !important;
  color: var(--text) !important;
  white-space: nowrap;
  transition: color 0.18s ease;
}

[data-enlace-nav='true']:hover {
  background-color: var(--accent-bg) !important;
}

[data-enlace-nav='true']:hover [data-enlace-texto='true'] {
  color: var(--accent-strong) !important;
}

[data-enlace-nav='true']:focus-visible {
  background-color: var(--accent-bg) !important;
  box-shadow: var(--ring);
}

[data-enlace-nav='true']:focus-visible [data-enlace-texto='true'] {
  color: var(--accent-strong) !important;
}

@media (max-width: 900px) {
  [data-cabecera='true'] {
    justify-content: center !important;
  }
}

@media (max-width: 640px) {
  [data-cabecera='true'] {
    position: static;
    padding-left: 12px !important;
    padding-right: 12px !important;
  }

  [data-nav='true'] {
    gap: 0 !important;
  }

  [data-enlace-nav='true'] {
    padding: 6px 10px !important;
  }

  [data-enlace-texto='true'] {
    font-size: 0.85rem !important;
  }
}

/* =========================================================
   4. Contenido principal y pie
   ========================================================= */
[data-main='true'] {
  width: 100%;
  padding: clamp(24px, 4vw, 46px) clamp(16px, 4vw, 38px) clamp(36px, 5vw, 60px) !important;
  animation: page-in 0.4s ease both;
}

@media (max-width: 640px) {
  [data-main='true'] {
    padding-left: 14px !important;
    padding-right: 14px !important;
  }
}

@keyframes page-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

[data-pie='true'] {
  flex: none;
  width: 100%;
  padding: 16px clamp(16px, 3vw, 30px) !important;
  border-top: 1px solid var(--border) !important;
  background-color: var(--surface-2) !important;
  align-items: center !important;
}

[data-pie-texto='true'] {
  margin: 0 !important;
  font-family: var(--sans) !important;
  font-size: 0.8rem !important;
  line-height: 1.6 !important;
  letter-spacing: 0.03em !important;
  color: var(--text-muted) !important;
  text-align: center;
}

/* =========================================================
   5. Página de inicio y 404 (tarjeta grande con degradado)
   ========================================================= */
[data-hero='true'] {
  position: relative;
  display: block !important;
  overflow: hidden;
  flex: none;
  width: 100%;
  max-width: 660px;
  margin: 0 auto !important;
  padding: clamp(28px, 5vw, 48px) clamp(22px, 5vw, 52px) !important;
  background-color: var(--surface) !important;
  background-image:
    radial-gradient(120% 140% at 0% 0%, var(--accent-bg), transparent 60%),
    linear-gradient(180deg, var(--surface), var(--surface-2));
  border: 1px solid var(--border) !important;
  border-radius: var(--radius-lg) !important;
  box-shadow: var(--shadow) !important;
  font-family: var(--heading) !important;
  font-size: clamp(1.4rem, 1rem + 1.8vw, 2.05rem) !important;
  font-weight: 600 !important;
  line-height: 1.3 !important;
  letter-spacing: -0.02em !important;
  color: var(--text-h) !important;
  text-align: center;
  text-wrap: balance;
}

[data-hero='true']::after {
  content: '';
  position: absolute;
  inset: 0 auto auto 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  opacity: 0.9;
}

/* =========================================================
   6. Tarjetas de contadores, valores y botones
   ========================================================= */
[data-tarjeta='true'] {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 10px !important;
  width: auto;
  max-width: 460px;
  margin: 22px auto !important;
  padding: 18px 22px !important;
  background-color: var(--surface) !important;
  background-image: linear-gradient(180deg, var(--surface), var(--surface-2));
  border: 1px solid var(--border) !important;
  border-radius: var(--radius-lg) !important;
  box-shadow: var(--shadow-sm) !important;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

[data-tarjeta='true']:hover {
  border-color: var(--accent-border) !important;
  box-shadow: var(--shadow) !important;
  transform: translateY(-2px);
}

[data-valor='true'] {
  font-family: var(--mono) !important;
  font-size: 1.4rem !important;
  font-weight: 600 !important;
  line-height: 1.6 !important;
  letter-spacing: -0.01em !important;
  padding: 4px 6px !important;
  min-width: 8ch !important;
  text-align: center;
}

[data-boton='true'] {
  display: inline-flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 0;
  min-height: 0;
  padding: 0.62em 1.15em !important;
  border: 1px solid var(--border-strong) !important;
  border-radius: 999px !important;
  background-color: var(--surface) !important;
  color: var(--text-h) !important;
  font-family: var(--sans) !important;
  font-size: 0.92rem !important;
  font-weight: 600 !important;
  line-height: 1 !important;
  cursor: pointer;
  box-sizing: border-box;
  transition:
    color 0.18s ease,
    border-color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.12s ease;
}

[data-boton-texto='true'] {
  color: inherit !important;
  font-family: inherit !important;
  font-size: inherit !important;
  font-weight: inherit !important;
  line-height: 1 !important;
}

[data-boton='true']:hover:not(:disabled):not([aria-disabled='true']) {
  color: var(--accent-strong) !important;
  border-color: var(--accent-border) !important;
  background-color: var(--accent-bg) !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 14px -8px rgba(15, 23, 42, 0.4);
}

[data-boton='true']:active:not(:disabled):not([aria-disabled='true']) {
  transform: translateY(0) scale(0.97);
  box-shadow: none;
}

[data-boton='true']:focus-visible {
  outline: none;
  border-color: var(--accent) !important;
  box-shadow: var(--ring) !important;
}

[data-boton='true']:disabled,
[data-boton='true'][aria-disabled='true'] {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

[data-tarjeta='true'] [data-boton='true'] {
  min-width: 46px !important;
  height: 42px !important;
  padding: 0 14px !important;
  font-size: 1rem !important;
}

@media (max-width: 640px) {
  [data-tarjeta='true'] {
    width: 100% !important;
    padding: 16px !important;
  }

  [data-valor='true'] {
    font-size: 1.2rem !important;
    min-width: 6ch !important;
  }
}

/* =========================================================
   7. Página del contador global
   ========================================================= */
[data-global-id='true'] {
  display: block !important;
  width: 100%;
  margin: 0 0 4px !important;
  font-family: var(--heading) !important;
  font-size: 1.15rem !important;
  font-weight: 500 !important;
  line-height: 1.2 !important;
  letter-spacing: -0.02em !important;
  color: var(--text-muted) !important;
  text-align: center;
  text-wrap: balance;
}

/* En react-dam los márgenes de h2 y tarjeta colapsan a 22px. */
[data-global-id='true'] + [data-tarjeta='true'] {
  margin-top: 18px !important;
}

/* =========================================================
   8. Lista de Rick y Morty
   ========================================================= */
[data-titulo-rick='true'] {
  display: block !important;
  margin: 4px 0 28px !important;
  font-family: var(--heading) !important;
  font-size: 2.6rem !important;
  font-weight: 600 !important;
  line-height: 1.1 !important;
  letter-spacing: -0.03em !important;
  text-align: center;
  text-wrap: balance;
  background-image: linear-gradient(100deg, var(--text-h), var(--accent));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent !important;
}

@media (max-width: 1024px) {
  [data-titulo-rick='true'] {
    font-size: 2rem !important;
  }
}

[data-elemento-rick='true'] {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  padding: 14px 16px 14px 20px !important;
  background-color: var(--surface) !important;
  border: 1px solid var(--border) !important;
  border-radius: var(--radius) !important;
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

[data-elemento-rick='true']::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  background: linear-gradient(180deg, var(--accent), var(--accent-2));
  opacity: 0;
  transition: opacity 0.18s ease;
}

[data-elemento-rick='true']:hover {
  transform: translateY(-2px);
  border-color: var(--accent-border) !important;
  box-shadow: var(--shadow);
}

[data-elemento-rick='true']:hover::before {
  opacity: 1;
}

[data-elemento-rick-texto='true'] {
  font-family: var(--sans) !important;
  font-size: 0.95rem !important;
  font-weight: 500 !important;
  line-height: 1.6 !important;
  color: var(--text-h) !important;
  text-align: left;
}

@media (max-width: 640px) {
  [data-elemento-rick='true'] {
    padding: 12px 12px 12px 16px !important;
  }

  [data-elemento-rick-texto='true'] {
    font-size: 0.88rem !important;
  }
}

[data-paginacion='true'] {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: center !important;
}

[data-paginacion='true'] [data-boton='true'] {
  margin: 0 4px !important;
}

[data-paginacion='true'] [data-boton='true']:hover:not(:disabled):not([aria-disabled='true']) {
  color: #fff !important;
  background-color: var(--accent) !important;
  border-color: var(--accent) !important;
}

[data-pagina='true'] {
  display: inline-block !important;
  margin: 18px auto 0 !important;
  padding: 6px 14px !important;
  font-family: var(--mono) !important;
  font-size: 0.8rem !important;
  line-height: 1.6 !important;
  color: var(--accent-strong) !important;
  background-color: var(--accent-bg) !important;
  border: 1px solid var(--accent-border) !important;
  border-radius: 999px !important;
  text-align: center;
}

/* =========================================================
   9. Responsive del marco
   ========================================================= */
@media (max-width: 640px) {
  #root {
    border-left-width: 0;
    border-right-width: 0;
    box-shadow: none;
  }
}

/* =========================================================
   10. Movimiento reducido
   ========================================================= */
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
`;

/**
 * Documento HTML raíz de la web.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenido de la ruta actual.
 * @returns {JSX.Element} Documento HTML completo.
 */
export default function Root({ children }) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } =
    useServerDocumentContext();

  return (
    <html lang="es" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Apuntes DAM | Desarrollo multiplataforma</title>
        <ScrollViewStyleReset />
        {headNodes}
        {/* Después de headNodes para que estos estilos ganen a los de RNW. */}
        <style dangerouslySetInnerHTML={{ __html: cssGlobal }} />
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
