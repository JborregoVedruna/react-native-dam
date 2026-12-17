# react-native-dam

Clon en **React Native (Expo SDK 58)** del proyecto `react-dam`: la misma app de
apuntes (contador local, contador con hook propio, contador global con contexto,
lista paginada de Rick y Morty, ruta 404 y layout con cabecera, navegación y pie),
pero con componentes nativos y **Expo Router** en lugar de `react-router-dom`.

Este README es una **guía paso a paso**: cada commit del repositorio añade aquí
la sección con lo que se ha hecho y cómo comprobarlo.

## Cómo está organizado el repositorio

* **`master`**: proyecto base, es decir, el clon de `react-dam` ya funcionando.
* **`tema-0` … `tema-9`**: una rama por cada tema del temario de React Native.
  Cada rama sale de `master` y tiene **un commit por punto** del tema; en cada
  commit se aplica el punto en el código y se añade su paso a esta guía.
* Si un punto no tiene sentido en este proyecto, se hace igualmente el commit
  explicando en la guía por qué no se ha implementado.

```bash
git branch -a          # ver master y las ramas tema-*
git checkout tema-4    # probar lo hecho en un tema
git log --oneline      # ver el commit de cada punto
```

## Cómo ejecutar la app

```bash
npm install            # instalar dependencias
npm start              # servidor de desarrollo (QR para Expo Go)
npm run android        # abrir en Android (emulador o dispositivo)
npm run web            # versión web en el navegador
npm run build:web      # exportar la web estática a dist/
```

## Equivalencias con react-dam (Web → React Native)

| react-dam (web) | react-native-dam | Diferencia clave |
| :--- | :--- | :--- |
| `src/main.jsx` + `App.jsx` | `app/_layout.js` + `app/index.js` | El punto de entrada es `expo-router/entry`; cada archivo de `app/` es una ruta. |
| `react-router-dom` (`createBrowserRouter`, `RouterProvider`) | `expo-router` (`<Stack>`, `<Link>`, `router`, `useLocalSearchParams`) | Enrutamiento basado en archivos: no hay tabla de rutas escrita a mano. |
| `src/layouts/MainLayout.jsx` (`<Outlet/>`) | `src/layouts/MainLayout.js` (`children`) | La cabecera, el `<main>` y el pie pasan a `<View>`, `<ScrollView>` y `<Text>`. |
| `src/pages/*.jsx` | `app/*.js` | `Home` → `app/index.js`, `ContadorGlobalPage` → `app/contadorglobal/[id].js`, `NotFoundPage` → `app/+not-found.js`. |
| `<div>`, `<span>`, `<button>`, `<h2>`, `<ul>` | `<View>`, `<Text>`, `<Pressable>`, `<Text>`, `<FlatList>` | No hay HTML: todo texto va dentro de `<Text>`. |
| `src/components/*.jsx` | `src/components/*.js` | Misma lógica; `<div style={{border}}>` → `<View style={styles.tarjeta}>`. |
| `src/context/CountContext/*` | `src/context/CountContext/*` | Idéntico: `createContext` + Provider en `app/_layout.js`. |
| `src/customhooks/useCounter.js` | `src/customhooks/useCounter.js` | Idéntico. |
| `src/index.css` y `src/App.css` | `src/theme/colores.js` + `StyleSheet.create` | Los estilos son objetos de JavaScript, sin CSS ni clases. |

## Guía paso a paso

### Paso base 1 — Crear el proyecto con `create-expo-app`

Se parte de la plantilla en blanco (JavaScript, sin Expo Router todavía):

```bash
npx create-expo-app@latest react-native-dam --template blank
```

Esto genera `App.js`, `index.js`, `app.json`, `assets/` y `package.json` con
`expo`, `react` y `react-native` en las versiones del SDK 58, e instala las
dependencias. El repositorio se inicializa con un commit inicial.

### Paso base 2 — Instalar Expo Router y configurarlo

Se añaden Expo Router, sus dependencias de navegación y las de web:

```bash
npx expo install expo-router react-native-safe-area-context react-native-screens \
  expo-linking expo-constants expo-status-bar react-dom react-native-web @expo/metro-runtime
```

Cambios de configuración:

* `package.json`: `"main": "expo-router/entry"` (el punto de entrada pasa a ser
  Expo Router) y script `"build:web": "expo export --platform web"`.
* `app.json`: `"scheme": "reactnativedam"` (esquema de enlaces profundos) y en
  `web`: `"output": "static"` y `"bundler": "metro"`. Los plugins `expo-router`
  y `expo-status-bar` los añade `expo install` automáticamente.
* Se borran `App.js` e `index.js` de la plantilla: ahora las pantallas viven en
  `app/`.

### Paso base 3 — Crear la estructura `app/` + `src/`

```
react-native-dam/
├── app/                              # Solo pantallas: cada archivo es una ruta
│   ├── _layout.js                    # Stack + SafeAreaProvider + CountProvider
│   ├── index.js                      # Ruta "/" (Home)
│   ├── contador.js                   # Ruta "/contador"
│   ├── contadorcustom.js             # Ruta "/contadorcustom"
│   ├── contadorglobal/[id].js        # Ruta "/contadorglobal/:id"
│   ├── rickymorty.js                 # Ruta "/rickymorty"
│   └── +not-found.js                 # Cualquier URL desconocida (404)
├── src/                              # Código que no es una ruta
│   ├── components/                   # Boton, Contador, ContadorCustom, ContadorGlobal, RickYMortyList
│   ├── context/CountContext/         # CountContext y CountProvider
│   ├── customhooks/                  # useCounter
│   ├── layouts/                      # MainLayout
│   └── theme/                        # colores
├── assets/                           # Icono, splash e imágenes
├── app.json
└── package.json
```

`app/` solo contiene pantallas: cada archivo se convierte en una URL. Todo lo
demás (componentes, contexto, hooks, tema) va en `src/` para que Expo Router no
lo trate como una ruta.

| Archivo de `app/` | URL que genera |
| :--- | :--- |
| `app/index.js` | `/` |
| `app/contador.js` | `/contador` |
| `app/contadorcustom.js` | `/contadorcustom` |
| `app/contadorglobal/[id].js` | `/contadorglobal/1`, `/contadorglobal/2`… |
| `app/rickymorty.js` | `/rickymorty` |
| `app/+not-found.js` | cualquier ruta desconocida (error 404) |

### Paso base 4 — Portar el layout (`MainLayout`)

`src/layouts/MainLayout.js` reproduce el marco de react-dam:

* **Cabecera:** marca `MyApp` (enlace a `/`), botón `← Atrás` que aparece
  cuando `router.canGoBack()` es `true` y barra de navegación con los mismos
  enlaces de react-dam. En móvil la barra es un `<ScrollView horizontal>`.
* **Cuerpo:** `<ScrollView>` con el contenido de la pantalla (o un `<View>` si
  la pantalla recibe `scroll={false}`, como la lista de Rick y Morty).
* **Pie:** «Derechos reservados..».
* Los enlaces usan `<Link href="/..." asChild>` envolviendo un `<Pressable>`, y
  la ruta activa se resalta con `usePathname()`.
* Todo el marco va dentro de `<SafeAreaView edges={['top', 'bottom']}>` para no
  quedar bajo la muesca ni la barra de gestos.

### Paso base 5 — Portar los componentes y páginas

* **`Contador.js`**: mismas props que en react-dam (`children`, `withDec`,
  `initialValue`); el estado es `useState` y el valor se pinta en verde si es
  par y en rojo si es impar.
* **`ContadorCustom.js`** y **`src/customhooks/useCounter.js`**: el hook devuelve
  `[count, increment, decrement, reset]`.
* **`CountContext.js`** + **`CountProvider.js`**: estado global del contador,
  montado en `app/_layout.js` para que lo compartan todas las pantallas.
* **`ContadorGlobal.js`**: lee `{ count, setCount }` con `useContext`.
* **`RickYMortyList.js`**: pide `https://rickandmortyapi.com/api/character/?page=N`
  con `useEffect` + `fetch`, muestra `ActivityIndicator` mientras carga y pinta
  los resultados con `<FlatList>`, con botones Anterior/Siguiente.
* **`app/contadorglobal/[id].js`**: lee el parámetro `id` con
  `useLocalSearchParams()` (equivalente a `useParams()` en react-dam).

### Paso base 6 — Comprobar que arranca

```bash
npm run build:web      # genera dist/ con una página por ruta
npm start              # y abrir en Expo Go / Android / web
```

Rutas que deben funcionar: `/`, `/contador`, `/contadorcustom`,
`/contadorglobal/1`, `/contadorglobal/2`, `/rickymorty` y una URL cualquiera
(404). El contador global mantiene el valor al pasar de `/contadorglobal/1` a
`/contadorglobal/2` porque el estado vive en el Provider de la raíz.

## Ramas del temario

| Rama | Tema | Puntos |
| :--- | :--- | :--- |
| `tema-0` | Crear el proyecto e instalar dependencias | pendiente |
| `tema-1` | Navegación con Expo Router | pendiente |
| `tema-2` | Componentes nativos | pendiente |
| `tema-3` | Estilos y Flexbox | pendiente |
| `tema-4` | Persistencia local | pendiente |
| `tema-5` | TanStack Query | pendiente |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | ✅ en la rama `tema-8` |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

---

## Tema 8: Despliegue en GitHub Pages

### Paso 8.1 — `app.json`: salida web estática y ruta base (`baseUrl`)

La app ya está preparada para exportarse como web (`npm run build:web`):

* `expo.web.output: "static"`: Expo genera un **HTML por cada ruta** (`/`,
  `/contador`, `/rickymorty`…) más los assets JS/CSS en `_expo/static/`.
* `expo.web.bundler: "metro"`: usa Metro también para web.

GitHub Pages publica los repositorios de proyecto en una **subcarpeta**:
`https://usuario.github.io/<repo>/`, no en la raíz del dominio. Por eso hay que
decirle a Expo cuál es esa subcarpeta:

```json
// app.json (este proyecto)
{
  "expo": {
    "web": { "output": "static", "bundler": "metro" },
    "experiments": { "baseUrl": "/react-native-dam" }
  }
}
```

`baseUrl` es el nombre del repositorio en GitHub con `/` delante. Así:

* Los `<script>`/`<link>` del HTML apuntan a
  `/react-native-dam/_expo/static/js/web/...` en vez de `/_expo/...`.
* Los enlaces y la navegación de Expo Router trabajan bajo esa subcarpeta.

Si cambias el nombre del repositorio hay que actualizar `baseUrl` (si no, el
sitio sale en blanco por assets 404). Si el repo se llama
`usuario.github.io` o usas un dominio propio, `baseUrl` debe ser `""` (vacío).

Aplicado en este paso: añadido `experiments.baseUrl: "/react-native-dam"` en
`app.json` (el repositorio remoto es `github.com/JborregoVedruna/react-native-dam`).

**Comprobación:** tras `npm run build:web`, `dist/index.html` referencia
`/react-native-dam/_expo/static/js/web/...` y las rutas generadas siguen siendo
las 7 de siempre.

### Paso 8.2 — Activar GitHub Pages con origen «GitHub Actions»

En el repositorio de GitHub (hay que tener permisos de administración):

1. **Settings → Pages**.
2. En *Build and deployment → Source*, elige **GitHub Actions** (no
   *Deploy from a branch*).
3. No hace falta crear la rama `gh-pages` ni tokens: el workflow usa el
   `GITHUB_TOKEN` del propio repositorio con los permisos que se declaran en el
   YAML (`pages: write`, `id-token: write`).
4. En organizaciones puede ser necesario permitir GitHub Pages/Actions en la
   política de la organización (Settings → Actions → General → Workflow
   permissions).

Si se deja *Deploy from a branch*, el job `deploy` falla con
**`Get Pages site failed`** porque el sitio no está configurado para ser
desplegado por Actions.

Este ajuste vive en la configuración del repositorio de GitHub, no en el
código, así que no genera cambios en el proyecto.

**Comprobación:** Settings → Pages muestra «GitHub Pages is currently being
built and deployed using a workflow» (o el enlace al workflow) en lugar de la
opción de rama.

### Paso 8.3 — La pipeline de despliegue (GitHub Actions)

En `.github/workflows/deploy-pages.yml` se define un workflow que:

* Se dispara en cada **push a `master`** y también a mano
  (`workflow_dispatch`).
* Declara permisos: `contents: read`, `pages: write` e `id-token: write`, y
  `concurrency: group: pages` para que no se solapen dos despliegues.
* Tiene dos jobs:
  * **`build`**: descarga el código (`actions/checkout`), configura **Node 22**
    (`actions/setup-node` con caché de npm), instala con `npm ci` (por eso
    `package-lock.json` debe estar subido), ejecuta `npm run build:web:pages`,
    prepara Pages (`actions/configure-pages`) y sube `dist/` como artefacto
    (`actions/upload-pages-artifact`, con `include-hidden-files: true` para que
    viaje `.nojekyll`).
  * **`deploy`**: depende de `build`, publica el artefacto con
    `actions/deploy-pages` en el entorno `github-pages` y expone su URL.

El script `scripts/adaptar-pages.js` (llamado por `npm run build:web:pages`)
adapta la salida de Expo a lo que necesita Pages:

| Adaptación | Por qué |
| :--- | :--- |
| Crea `dist/.nojekyll` | Sin él, Jekyll ignora `_expo/` y el sitio sale en blanco. |
| Copia `+not-found.html` a `404.html` | Pages sirve esa página en cualquier ruta inexistente. |
| Duplica `contador.html` → `contador/index.html` (y las demás rutas) | Pages sirve `/contador` desde `contador/index.html` (URL bonita). |
| Duplica `[id].html` → `contadorglobal/1/index.html` y `/2/index.html` | Son las dos rutas dinámicas que enlaza el menú de la app. |

```bash
npm run build:web:pages   # expo export --platform web && node scripts/adaptar-pages.js
```

Aplicado en este paso: creados `.github/workflows/deploy-pages.yml`,
`scripts/adaptar-pages.js` y el script `build:web:pages` en `package.json`.

**Comprobación:** en local, `npm run build:web:pages` termina con la lista de
copias y crea `dist/.nojekyll`, `dist/404.html` y las carpetas por ruta. En
GitHub, hacer push a `master` (o *Run workflow*) lanza la pipeline; el job
`deploy` muestra la URL `https://jborregovedruna.github.io/react-native-dam/`.

### Paso 8.4 — Comprobar el resultado y fallos típicos

1. Haz push a `master` (el workflow solo escucha `master`; las ramas `tema-*`
   no lanzan el despliegue).
2. En GitHub, pestaña **Actions → Deploy a GitHub Pages**: se ven los jobs
   `build` y `deploy` en verde.
3. La URL final aparece en el job `deploy` y en **Settings → Pages**:
   `https://jborregovedruna.github.io/react-native-dam/`.
4. Ábrela y prueba `/contador`, `/contadorcustom`, `/rickymorty`,
   `/contadorglobal/1`, `/contadorglobal/2` y una ruta inventada (muestra la
   página 404).

**Fallos típicos:**

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| Página en blanco con errores 404 en `_expo/static/...` | `experiments.baseUrl` no coincide con el nombre del repo. | Ajusta `baseUrl` en `app.json` (`/react-native-dam`) y vuelve a desplegar. |
| Página en blanco con 404 en `_expo/...` pero el HTML carga | Falta `dist/.nojekyll` o el artefacto no lo incluye. | Revisa `scripts/adaptar-pages.js` y `include-hidden-files: true` en el workflow. |
| El job `deploy` falla con `Get Pages site failed` | Pages no está configurado con origen **GitHub Actions**. | Settings → Pages → Source: GitHub Actions (paso 8.2). |
| El workflow no aparece en Actions | El YAML no está en `master` o tiene un error de sintaxis. | Fusiona `tema-8` en `master` y revisa la pestaña Actions. |
| Falla el job `build` en `npm ci` | `package-lock.json` desincronizado o sin subir. | Ejecuta `npm install` en local, commitea el lock y vuelve a hacer push. |
| Las rutas bonitas (`/contador`) dan 404 | No se ejecutó `build:web:pages` (se usó `build:web`). | Usa el script `build:web:pages` en el workflow. |
| `/contadorglobal/7` (id distinto de 1 o 2) muestra 404 | Pages es estático y el script solo genera los ids 1 y 2. | En esta demo usa las rutas enlazadas; en una app real con ids arbitrarios haría falta una función/redirección o SPA fallback. |

Aplicado en este paso: no hay cambios de código; quedan documentados la
comprobación y los fallos típicos.

**Comprobación:** el workflow en `master` termina en verde y la web publicada
en `https://jborregovedruna.github.io/react-native-dam/` muestra la pantalla de
inicio con sus estilos.

<!-- siguiente-paso -->
