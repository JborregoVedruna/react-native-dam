# react-native-dam

Migración de `react-dam` a **React Native con Expo SDK 58 y Expo Router**
(JavaScript). La app resultante es un clon visual y funcional del proyecto
original: misma Home con la bienvenida, mismos contadores, misma lista paginada
de Rick y Morty, misma ruta 404, misma cabecera con navegación y mismo pie.

La versión web publicada reproduce el aspecto de `react-dam` (fondo con
degradados, marco centrado de 1126 px, tipografía, tarjetas, botones, hover,
rejilla de Rick y Morty y tema oscuro) y se despliega en GitHub Pages. En móvil
se usan los componentes nativos de React Native y las pestañas de Expo Router.

Este README explica, paso a paso y tema a tema, cómo se ha abordado la
migración y qué hay realmente implementado en el proyecto actual.

## Cómo está organizado el repositorio

* **`master`**: proyecto integrado. Contiene todos los temas aplicados, el clon
  web de `react-dam` y el despliegue automático en GitHub Pages.
* **`tema-0` … `tema-9`**: ramas de trabajo de cada tema del temario. Se
  conservan como referencia de cómo se construyó cada punto. Se integraron en
  `master` mediante los PR #1 a #10.
* **Código de la app**:
  * **`app/`**: rutas de Expo Router. Solo hay pantallas, layouts y archivos
    especiales (`+html.js`, `+not-found.js`).
  * **`src/`**: todo lo que no es una ruta (componentes, contexto, hooks,
    almacenamiento, layout y tema).
  * **`scripts/adaptar-pages.js`**: adapta la exportación estática para GitHub
    Pages.
  * **`.github/workflows/deploy-pages.yml`**: pipeline de compilación y
    despliegue.

```bash
git branch -a          # master y ramas tema-0 ... tema-9
git log --oneline      # integración de los temas y migración web
```

## Cómo ejecutar la app

```bash
npm install                # instalar dependencias
npm start                  # servidor de desarrollo (Expo Go / desarrollo)
npm run android            # abrir en Android (emulador o dispositivo)
npm run web                # versión web en el navegador
npm run build:web          # exportación estática a dist/
npm run build:web:pages    # exportación + adaptación para GitHub Pages
```

Rutas principales: `/`, `/contador`, `/contadorcustom`, `/rickymorty`,
`/contadorglobal/1`, `/contadorglobal/2` y cualquier URL desconocida (404).

## Equivalencias con react-dam (Web → React Native)

| react-dam (web) | react-native-dam | Diferencia clave |
| :--- | :--- | :--- |
| `src/main.jsx` + `App.jsx` | `app/_layout.js` | El punto de entrada es `expo-router/entry`; cada archivo de `app/` define una ruta. |
| `react-router-dom` (`RouterProvider`, `Link`, `useParams`) | `expo-router` (`Stack`, `Tabs`, `Link`, `useLocalSearchParams`) | Enrutamiento basado en archivos; no hay tabla de rutas escrita a mano. |
| `src/layouts/MainLayout.jsx` (`<Outlet/>`) | `src/layouts/MainLayout.js` (`children`) | Cabecera, contenido y pie pasan a `View`, `ScrollView` y `Text`. |
| `src/pages/Home.jsx` | `app/(tabs)/index.js` | Home reducida a la tarjeta con `BIENVENIDOS A MI PAGINA DE APUNTES`. |
| `src/pages/NotFoundPage.jsx` | `app/+not-found.js` | Tarjeta con `ERROR 404`. |
| `src/components/*.jsx` | `src/components/*.js` | Misma lógica; `<div style={{border}}>` pasa a `Tarjeta` (`View`). |
| `src/context/CountContext/*` | `src/context/CountContext/*` | Mismo patrón: `createContext` + `CountProvider` en la raíz. |
| `src/customhooks/useCounter.js` | `src/customhooks/useCounter.js` | Igual; además se añaden `useCount` y `useAppState`. |
| `src/index.css` y `src/App.css` | `src/theme/*`, `StyleSheet.create` y `app/+html.js` | En móvil los estilos son objetos JS; en web un CSS global reproduce el original. |

## Guía paso a paso

### Paso base 1 - Crear el proyecto con `create-expo-app`

Se partió de la plantilla en blanco de Expo (JavaScript) con el SDK 58:

```bash
npx create-expo-app@latest react-native-dam --template blank
```

Después se añadió Expo Router, se configuró `"main": "expo-router/entry"` en
`package.json` y se eliminaron `App.js` e `index.js` de la plantilla: las
pantallas pasan a vivir en `app/`.

### Paso base 2 - Instalar Expo Router y configurarlo

Se instalaron con `npx expo install` las dependencias de navegación y web:
`expo-router`, `react-native-safe-area-context`, `react-native-screens`,
`expo-linking`, `expo-constants`, `expo-status-bar`, `react-dom`,
`react-native-web` y `@expo/metro-runtime`.

Configuración aplicada:

* **`package.json`**: `"main": "expo-router/entry"` y scripts `web`,
  `build:web` y `build:web:pages`.
* **`app.json`**:
  * `"scheme": "reactnativedam"`.
  * `web`: `"output": "static"` y `"bundler": "metro"`.
  * `experiments.baseUrl`: `"/react-native-dam"` para GitHub Pages.
  * `plugins`: `expo-router`, `expo-status-bar` y `expo-secure-store`.

### Paso base 3 - Crear la estructura `app/` + `src/`

Estructura actual del proyecto:

```
react-native-dam/
├─ app/                              # Solo rutas de Expo Router
│  ├─ _layout.js                     # Stack raíz + proveedores + tema
│  ├─ +html.js                       # Documento HTML y CSS global de web
│  ├─ +not-found.js                  # Ruta 404
│  ├─ (tabs)/
│  │  ├─ _layout.js                  # Tabs (visibles en móvil, ocultas en web)
│  │  ├─ index.js                    # Ruta "/" (Home)
│  │  ├─ contador/
│  │  │  └─ index.js                 # Ruta "/contador"
│  │  ├─ contadorcustom.js           # Ruta "/contadorcustom"
│  │  └─ rickymorty.js               # Ruta "/rickymorty"
│  └─ contadorglobal/
│     └─ [id].js                     # Ruta "/contadorglobal/:id"
├─ src/                              # Código fuera de las rutas
│  ├─ components/                    # Boton, Tarjeta, Contador*, RickYMortyList...
│  ├─ context/CountContext/          # CountContext y CountProvider
│  ├─ customhooks/                   # useCounter, useCount, useAppState
│  ├─ data/navegacion.js             # Enlaces de la cabecera
│  ├─ layouts/MainLayout.js          # Cabecera, contenido y pie
│  ├─ storage/contadorStorage.js     # Persistencia con AsyncStorage
│  └─ theme/                         # colores, espaciado, tipografia y web
├─ scripts/adaptar-pages.js
├─ assets/
├─ app.json
└─ package.json
```

`app/` solo contiene pantallas y layouts: cualquier otro archivo en `app/`
sería interpretado como una ruta. Por eso los datos de navegación están en
`src/data/navegacion.js` y los componentes en `src/components/`.

| Archivo de `app/` | URL que genera |
| :--- | :--- |
| `app/(tabs)/index.js` | `/` |
| `app/(tabs)/contador/index.js` | `/contador` |
| `app/(tabs)/contadorcustom.js` | `/contadorcustom` |
| `app/(tabs)/rickymorty.js` | `/rickymorty` |
| `app/contadorglobal/[id].js` | `/contadorglobal/1`, `/contadorglobal/2`… |
| `app/+not-found.js` | cualquier ruta desconocida (404) |

El grupo `(tabs)` no aparece en la URL: sirve para compartir el layout de
pestañas entre Inicio, Contador, Contador Custom y Rick y Morty.

### Paso base 4 - Portar el layout (`MainLayout`)

`src/layouts/MainLayout.js` sustituye al `MainLayout.jsx` de `react-dam`:

* **Cabecera (`[data-cabecera]`)**: marca `MyApp` como enlace a `/` y barra de
  navegación con los cinco enlaces originales: `Contador`, `RickYMorty`,
  `Contador Global 1`, `Contador Global 2` y `Contador Custom`. No hay botón
  «Atrás» porque el original tampoco lo tenía.
* **Navegación en web**: los enlaces se pintan en un `View` con `flexWrap` para
  que se coloquen en varias filas como el `<nav>` original.
* **Navegación en móvil**: la barra es un `ScrollView` horizontal.
* **Enlaces**: `<Link href="..." asChild>` de `expo-router` envolviendo un
  `<Pressable>`, que actúa como enlace accesible.
* **Cuerpo**: por defecto un `ScrollView` con el contenido. Si la pantalla pasa
  `scroll={false}` (Rick y Morty), se usa un `View` para no anidar dos listas
  desplazables.
* **Pie (`[data-pie]`)**: texto `Derechos reservados..`.
* **Área segura**: todo el layout va dentro de `SafeAreaView` de
  `react-native-safe-area-context` con `edges={['top', 'bottom']}`.
* **Soporte de `RefreshControl`**: el `ScrollView` monta un `RefreshControl` solo
  si la pantalla pasa `onRefrescar`; ninguna pantalla actual lo activa porque el
  original no tenía «deslizar para actualizar».

### Paso base 5 - Portar los componentes y páginas

* **`Boton.js`**: `Pressable` con `onPress`, `disabled`, `accessibilityRole`,
  `android_ripple`, `hitSlop` y estilo según el estado `pressed`.
* **`Tarjeta.js`**: `View` con borde, fondo, radio y distribución en fila con
  `flexWrap`, equivalente a la tarjeta con borde negro de los contadores.
* **`Contador.js`**: mismas props que el original (`children`, `withDec`,
  `initialValue`), estado local con `useState`, color verde si el valor es par
  y rojo si es impar, y rebote con Reanimated.
* **`ContadorCustom.js` + `useCounter.js`**: el hook encapsula el estado y
  devuelve `[count, increment, decrement, reset]`.
* **`CountContext.js` + `CountProvider.js` + `useCount.js`**: contador global
  compartido mediante `useContext`, montado en `app/_layout.js`.
* **`ContadorGlobal.js`**: muestra `-`, `Valor: {count}` y `+` usando `useCount`.
* **`RickYMortyList.js`**: título `Lista de elementos`, rejilla de tarjetas con
  los nombres, botones `Anterior`/`Siguiente` e indicador `pagina: N`. Por
  dentro usa `useQuery` y `useAppState`.
* **Páginas**:
  * Home: solo la bienvenida dentro de la tarjeta grande.
  * 404: solo `ERROR 404` dentro de la misma tarjeta.
  * Contador global: texto `Este es el contador con id: {id}` y la tarjeta.
* **Web**: `app/+html.js` carga el CSS global que reproduce `react-dam`
  (degradados, marco de 1126 px, hover, animaciones y tema oscuro). Los
  componentes marcan nodos con `webData(...)` para que el CSS los seleccione.

### Paso base 6 - Comprobar que arranca

```bash
npm run build:web:pages   # exporta dist/ y lo adapta a GitHub Pages
npm run web               # o npm start para Expo Go / Android
```

Comprobaciones funcionales realizadas en la versión web:

* `/` muestra solo `BIENVENIDOS A MI PAGINA DE APUNTES` dentro de la tarjeta.
* `/contador` tiene un único botón `+` y el valor cambia de color según par/impar.
* `/contadorcustom` tiene `-`, `+` y `reset`.
* `/contadorglobal/1` y `/contadorglobal/2` comparten el mismo valor y lo
  conservan al recargar.
* `/rickymorty` carga los personajes, los muestra en rejilla y pagina.
* Una URL inexistente muestra `ERROR 404`.
* En web no se ve la barra inferior de pestañas; la navegación es la cabecera.

## Ramas del temario

| Rama | Tema | Integración |
| :--- | :--- | :--- |
| `tema-0` | Crear el proyecto e instalar dependencias | PR #1 |
| `tema-1` | Navegación con Expo Router | PR #2 |
| `tema-2` | Componentes nativos | PR #3 |
| `tema-3` | Estilos y Flexbox | PR #4 |
| `tema-4` | Persistencia local | PR #5 |
| `tema-5` | TanStack Query | PR #6 |
| `tema-6` | Área segura, teclado y ciclo de vida | PR #7 |
| `tema-7` | Compilar la app y obtener el APK | PR #8 |
| `tema-8` | Despliegue en GitHub Pages | PR #9 |
| `tema-9` | Componentes extra, animaciones y gestos | PR #10 |

Todas las ramas siguen existiendo en local y en `origin`; no se han borrado.
La migración final del clon web está en `master` en el commit
`44bbf41 Clonar interfaz web de react-dam en React Native`.

---

## Tema 0: Crear el proyecto e instalar dependencias

### Paso 0.1 - Requisitos previos

* **Node.js 22 o superior** (`package.json` declara `"engines": { "node": ">=22" }`).
* **npm** para instalar y ejecutar los scripts.
* Para probar en móvil: **Expo Go** o un dispositivo/emulador Android.
* Para compilar APK: Android Studio, SDK de Android y JDK (Tema 7).
* Opcional: cuenta de GitHub y permisos de escritura en el repositorio para
  publicar en Pages.

### Paso 0.2 - Crear el proyecto con `create-expo-app` y elegir plantilla

El proyecto se creó con la plantilla en blanco en JavaScript. Después se
migró el punto de entrada a Expo Router:

* `package.json`: `"main": "expo-router/entry"`.
* `app.json`: `"scheme": "reactnativedam"` para enlaces profundos y
  configuración web estática.
* Se eliminaron `App.js` e `index.js` de la plantilla.

### Paso 0.3 - Instalar librerías con `npx expo install`

Las dependencias principales del `package.json` actual son:

```bash
npx expo install expo-router react-native-safe-area-context react-native-screens \
  expo-linking expo-constants expo-status-bar react-dom react-native-web \
  @expo/metro-runtime @react-native-async-storage/async-storage expo-secure-store \
  @tanstack/react-query react-native-gesture-handler react-native-reanimated \
  react-native-worklets
```

Se usa `npx expo install` en lugar de `npm install` para que Expo elija las
versiones compatibles con el SDK 58.

### Paso 0.4 - Arrancar el servidor: `npx expo start` y Expo Go

Scripts disponibles en `package.json`:

| Comando | Qué hace |
| :--- | :--- |
| `npm start` | `expo start`: servidor de desarrollo con QR para Expo Go. |
| `npm run android` | `expo start --android`. |
| `npm run android:device` | `expo run:android --device` para un dispositivo conectado. |
| `npm run web` | `expo start --web`. |
| `npm run start:clear` | Arranca limpiando la caché de Metro. |
| `npm run start:tunnel` | Arranca con túnel para redes externas. |
| `npm run prebuild:android` | Genera la carpeta nativa `android/`. |
| `npm run build:web` | Exporta la web estática a `dist/`. |
| `npm run build:web:pages` | Exporta y adapta `dist/` para GitHub Pages. |

### Paso 0.5 - Estructura del proyecto: `app/` y `src/`

Se separó el código en dos zonas:

* **`app/`**: solo archivos de ruta de Expo Router (`_layout.js`, `(tabs)/`,
  `contadorglobal/[id].js`, `+not-found.js` y `+html.js`).
* **`src/`**: componentes, contexto, hooks, almacenamiento, datos de
  navegación, layout y tema.
* **`src/data/navegacion.js`**: array `ENLACES_NAVEGACION` con los enlaces de la
  cabecera. Se sacó de `app/` para que Expo Router no lo tratara como pantalla.
* **`src/theme/`**: `colores.js`, `espaciado.js`, `tipografia.js` y `web.js`.
* **`scripts/adaptar-pages.js`**: adaptación de la salida estática para Pages.

### Paso 0.6 - Dependencias clave del temario

| Dependencia | Dónde se usa en el proyecto |
| :--- | :--- |
| `expo-router` | Rutas de `app/`, `Stack`, `Tabs`, `Link`, `useLocalSearchParams`, `ThemeProvider` y `DefaultTheme`. |
| `react-native-safe-area-context` | `SafeAreaProvider` en `app/_layout.js` y `SafeAreaView` en `MainLayout`. |
| `react-native-screens` | Soporte nativo de navegación de Expo Router. |
| `expo-status-bar` | `<StatusBar style="dark" />` en `app/_layout.js`. |
| `react-native-web`, `react-dom`, `@expo/metro-runtime` | Versión web y exportación estática. |
| `@react-native-async-storage/async-storage` | Persistencia del contador global en `src/storage/contadorStorage.js`. |
| `expo-secure-store` | Instalado y declarado en `app.json`; no se usa en la interfaz porque no hay datos sensibles. |
| `@tanstack/react-query` | `QueryClientProvider` en la raíz y `useQuery` en `RickYMortyList`. |
| `react-native-gesture-handler` | `GestureHandlerRootView` y componente experimental `TarjetaArrastrable`. |
| `react-native-reanimated` y `react-native-worklets` | Rebote del valor en `Contador` y animación de `TarjetaArrastrable`. |

### Paso 0.7 (OPTIONAL) - Emulador de Android con Android Studio (AVD)

Es opcional para el objetivo web. Si se quiere probar en Android:

1. Instalar Android Studio y un SDK/AVD.
2. Arrancar el emulador.
3. Ejecutar `npm run android` o `npx expo start` y abrir en Expo Go.

En este proyecto no se han commiteado carpetas `android/` ni `ios/`; se
generan cuando se necesitan con `npm run prebuild:android`.

---

## Tema 1: Navegación con Expo Router

### Paso 1.1 - Enrutamiento basado en archivos (`app/`)

Cada archivo de `app/` es una ruta:

* `app/(tabs)/index.js` → `/`.
* `app/(tabs)/contador/index.js` → `/contador`.
* `app/(tabs)/contadorcustom.js` → `/contadorcustom`.
* `app/(tabs)/rickymorty.js` → `/rickymorty`.
* `app/contadorglobal/[id].js` → ruta dinámica `/contadorglobal/:id`.
* `app/+not-found.js` → comodín para cualquier URL desconocida.
* `app/+html.js` → documento HTML raíz de la exportación web.

Es la alternativa de Expo Router a la tabla manual de `react-router-dom` de
`react-dam`.

### Paso 1.2 - Configuración global en `_layout.js`

`app/_layout.js` es el envoltorio de toda la app:

1. Importa `'react-native-gesture-handler'` al principio.
2. Envuelve todo con `GestureHandlerRootView`.
3. Añade `SafeAreaProvider` con `initialWindowMetrics`.
4. Crea un único `QueryClient` fuera del componente
   (`clienteConsultas`) y lo pasa a `QueryClientProvider`.
5. Envuelve con `CountProvider` para compartir el contador global.
6. Aplica `ThemeProvider` con un tema basado en `DefaultTheme` cuyo fondo y
   tarjeta son transparentes en web, para dejar ver el marco blanco de `#root`.
7. Monta `<StatusBar style="dark" />`.
8. Declara el `<Stack>` con `headerShown: false` (cada pantalla dibuja su
   cabecera con `MainLayout`) y `contentStyle` transparente en web.

Pantallas declaradas en el `Stack`:

* `(tabs)`: grupo de las cuatro secciones principales.
* `contadorglobal/[id]`: se apila sobre las pestañas.
* `+not-found`: página 404.

### Paso 1.3 - Stack, Tabs y Drawer: tres formas de navegar

* **Stack**: usado en `app/_layout.js` como navegador raíz.
* **Tabs**: usado en `app/(tabs)/_layout.js`. Tiene cuatro pestañas:
  * Inicio (`index`).
  * Contador (`contador/index`).
  * Custom (`contadorcustom`).
  * Rick y Morty (`rickymorty`).
* **Web**: en `TabsLayout`, si `Platform.OS === 'web'`, se aplica
  `tabBarStyle: { display: 'none' }` y `sceneStyle` transparente. Así en web no
  se ve la barra inferior y la única navegación es la cabecera de `MainLayout`,
  igual que en `react-dam`. En móvil la barra de pestañas sí se muestra.
* **Drawer**: no se usa; el original no tiene menú lateral y la navegación entre
  secciones es la cabecera.

### Paso 1.4 - Navegación imperativa y declarativa

La navegación visible se hace de forma **declarativa** con `<Link>` de
`expo-router`:

```js
<Link href="/contador" asChild>
  <Pressable accessibilityRole="link">
    <Text>Contador</Text>
  </Pressable>
</Link>
```

Los enlaces se generan recorriendo `ENLACES_NAVEGACION` en `MainLayout`. La
marca `MyApp` es también un `<Link href="/">` que vuelve al inicio. La API
imperativa de Expo Router (`router.push`, `router.back`, etc.) está disponible,
pero no se usa en ninguna pantalla porque el original navega mediante enlaces
de cabecera y no tenía botón «Atrás».

### Paso 1.5 - Parámetros de ruta (`useLocalSearchParams`)

`app/contadorglobal/[id].js` lee el segmento dinámico con
`useLocalSearchParams()` (equivalente a `useParams()` de react-router):

```js
const { id } = useLocalSearchParams();
```

Muestra `Este es el contador con id: {id}` y debajo `<ContadorGlobal />`. El
valor de `id` siempre llega como string. En la exportación estática el HTML
inicial de la ruta dinámica contiene `[id]`; al hidratarse en el navegador se
sustituye por `1`, `2`, etc. Por eso `scripts/adaptar-pages.js` duplica esa
página para `/contadorglobal/1` y `/contadorglobal/2`.

---

## Tema 2: Componentes nativos

### Paso 2.1 - Contenedor `<View>` en lugar de `<div>`

En React Native no existe HTML. Los contenedores son `<View>`:

* `MainLayout`: cabecera, navegación, cuerpo y pie.
* `Tarjeta`: la caja con borde que envuelve los contadores.
* `RickYMortyList`: contenedor de la lista, tarjetas y pie de paginación.
* Pantallas: el contenido va dentro de `MainLayout`.

Un `<View>` ya es Flexbox y por defecto coloca a sus hijos en columna.

### Paso 2.2 - La regla de oro del `<Text>`

**Todo texto visible va dentro de un `<Text>`**. En React Native no se puede
escribir texto directamente dentro de un `<View>`. Además, los estilos de
fuente no se heredan del padre: cada `<Text>` define su propio color, tamaño y
peso. Ejemplos en el proyecto:

* `MainLayout`: textos de marca, enlaces, títulos y pie.
* `Boton`: el texto del botón es un `<Text>` dentro de `Pressable`.
* `Contador`: `<Animated.Text>` para el valor animado.
* `RickYMortyList`: título, nombre de cada personaje e indicador de página.

En web el CSS global añade `line-height: 1.6` a los textos renderizados por
React Native Web para igualar el interlineado del `body` original.

### Paso 2.3 - Entrada de texto con `<TextInput>`

No se usa en la interfaz final. `react-dam` no tiene formularios ni campos de
texto en ninguna de sus pantallas; las demos de ejemplo que se habían añadido a
la Home durante el temario se retiraron para que el clon sea fiel. Si en el
futuro se añade un formulario, el equivalente nativo sería `<TextInput>` con
`value` y `onChangeText`; no hay ningún `<TextInput>` montado actualmente.

### Paso 2.4 - Interacción táctil con `<Pressable>`

Sustituye a `<button>`. El componente `src/components/Boton.js` usa:

* `onPress`: acción al pulsar.
* `disabled`: deshabilita el botón.
* `accessibilityRole="button"` y `accessibilityState={{ disabled }}`.
* `android_ripple`: onda de tinta en Android.
* `hitSlop={8}`: amplía la zona táctil sin agrandar el botón.
* `style={({ pressed }) => [...]}`: aplica estilo visual al pulsar.

Los enlaces de navegación también usan `Pressable` dentro de `<Link asChild>`.
En web el CSS global añade `:hover`, `:active`, `:focus-visible` y `:disabled`
para igualar el aspecto del original.

### Paso 2.5 - Listas eficientes: `<ScrollView>`, `<FlatList>` y `<SectionList>`

* **`ScrollView`**: usado en `MainLayout` para el contenido general y en la
  navegación horizontal en móvil.
* **`FlatList`**: usado en `RickYMortyList`. Recibe `data`, `keyExtractor`,
  `renderItem`, `numColumns`, `ListHeaderComponent` y `ListFooterComponent`.
  El número de columnas se calcula con el ancho disponible (`onLayout`) para
  imitar la rejilla `repeat(auto-fill, minmax(180px, 1fr))` del original:
  * escritorio: tantas columnas como quepan con mínimo 180 px;
  * hasta 640 px: 2 columnas;
  * hasta 440 px: 1 columna.
  Al cambiar `numColumns`, `FlatList` exige remontar la lista; por eso la
  `key` incluye el número de columnas.
* **`SectionList`**: no se usa. El índice por secciones que existía en la demo
  de la Home fue retirado porque `react-dam` no lo tiene.
* **Regla**: no anidar una `FlatList` dentro de un `ScrollView`. Por eso la
  pantalla de Rick y Morty usa `<MainLayout scroll={false}>`: la propia
  `FlatList` gestiona el desplazamiento.

---

## Tema 3: Estilos y Flexbox en móvil

### Paso 3.1 - Flexbox por defecto en columna (`flexDirection: 'column'`)

En React Native todos los `<View>` son contenedores Flexbox y su dirección por
defecto es `column`. En el proyecto:

* Las pantallas y `MainLayout` apilan cabecera, cuerpo y pie en columna.
* `Tarjeta` cambia a `flexDirection: 'row'` y `flexWrap: 'wrap'` para colocar
  botones y valor en fila, con `alignItems: 'center'`, `justifyContent: 'center'`
  y `gap: 10`.
* `MainLayout` usa `flex: 1` en el contenedor y en el `ScrollView` para que el
  pie quede abajo y el contenido ocupe el espacio disponible.
* La cabecera usa `flexDirection: 'row'`, `flexWrap: 'wrap'` y
  `justifyContent: 'space-between'`.

### Paso 3.2 - Sin unidades de medida (`px`, `rem`, `em`)

En los `StyleSheet.create` todos los tamaños son números sin unidades
(interpretados como píxeles independientes de densidad). La escala está
centralizada en `src/theme/espaciado.js`:

* `espaciado`: `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `xxl: 32`.
* `radio`: `sm: 10`, `md: 12`, `lg: 18`, `pill: 999`.
* `texto`: `sm: 13`, `base: 14`, `md: 15`, `lg: 18`, `xl: 24`.

Los colores están en `src/theme/colores.js` con los mismos tokens que
`react-dam` (`fondo`, `superficie`, `superficie2`, `borde`, `texto`,
`textoTitulo`, `acento`, `acento2`, `acentoFuerte`, `exito`, `peligro`...).
La pila monoespaciada está en `src/theme/tipografia.js` (`fuenteMono`).

En `app/+html.js` sí se usa CSS con `px`, `rem`, `clamp()` y `vw` porque es el
CSS global de la versión web, equivalente a `src/index.css` y `src/App.css`.

### Paso 3.3 - Sin herencia de estilos en cascada

En React Native no hay cascada CSS ni herencia de estilos entre componentes:
cada componente recibe su `style` mediante `StyleSheet.create`. Por eso:

* Cada `<Text>` define su tipografía.
* Los botones reciben estilos propios (`Boton.js`).
* Las páginas importan `colores` y crean su propio `StyleSheet`.

**Caso especial de la versión web**: React Native Web no permite desde
`StyleSheet.create` cosas como `:hover`, `::before`/`::after`, gradientes CSS,
`clamp()` o una rejilla CSS. Para lograr un clon visual fiel se añadió:

1. **`src/theme/web.js`**: función `webData(nombre)` que devuelve
   `{ dataSet: { [nombre]: 'true' } }` en web y `{}` en móvil. React Native Web
   convierte `dataSet` en atributos `data-*` del DOM.
2. **Atributos `data-*`** en los componentes: `data-hero`, `data-tarjeta`,
   `data-boton`, `data-valor`, `data-cabecera`, `data-nav`, `data-main`,
   `data-pie`, `data-titulo-rick`, `data-elemento-rick`, `data-paginacion`,
   `data-pagina`, `data-global-id`, etc.
3. **`app/+html.js`**: documento HTML raíz con un `<style>` global que
   reproduce los tokens, el fondo con degradados radiales, el marco `#root` de
   1126 px con borde y sombra, la cabecera con icono degradado, la navegación en
   píldoras, las tarjetas, los botones con hover, los valores en monospace, la
   rejilla de Rick y Morty, la paginación, el tema oscuro por
   `prefers-color-scheme` y `prefers-reduced-motion`.

Junto con `app/_layout.js` (fondo transparente del tema de navegación) y
`app/(tabs)/_layout.js` (barra de pestañas oculta en web), esto permite que la
web se vea como `react-dam`.

**Estilos nativos compartidos (`src/theme/estilosNativos.js`)**

Para que Android/iOS no se queden con el aspecto plano por defecto se añadió
un módulo de estilos nativos. Todos sus valores se crean con `Platform.select`
y la rama `default` devuelve `{}`, así que **en web no aplican nada** y el CSS
global de `app/+html.js` sigue mandando:

| Estilo | Dónde se aplica | Qué añade en móvil |
| :--- | :--- | :--- |
| `sombraTarjeta` | `Tarjeta.js` | Sombra profunda en las tarjetas de los contadores. |
| `sombraSuave` | `MainLayout.js` (cabecera y pie) | Elevación ligera que separa cabecera y pie del contenido. |
| `sombraHeroe` / `heroeNativo` | Home (`app/(tabs)/index.js`) y 404 (`app/+not-found.js`) | Sombra profunda y borde de acento en la tarjeta grande. |
| `valorContadorNativo` | `Contador`, `ContadorCustom` y `ContadorGlobal` | Píldora con fondo, borde y radio alrededor del valor. |
| `botonNativo` | `Boton.js` | Altura táctil mínima de 44 px y sombra suave. |
| `idGlobalNativo` | `app/contadorglobal/[id].js` | Resalta en color de acento el texto con el id. |
| `elementoRickNativo` | `RickYMortyList.js` | Borde de acento a la izquierda y sombra en cada personaje. |

Además, `MainLayout` usa `colores.fondo` como fondo en móvil (en web sigue
transparente para dejar ver el marco de `react-dam`) y la barra de pestañas de
`app/(tabs)/_layout.js` tiene altura, relleno y etiquetas con más peso.

### Paso 3.4 (OPTIONAL) - NativeWind: Tailwind CSS en React Native

No se ha usado. Se eligió `StyleSheet.create` para los estilos nativos y el CSS
global de `app/+html.js` para los detalles exclusivos de web. NativeWind no
está instalado ni configurado.

---

## Tema 4: Persistencia local (AsyncStorage, SecureStore y useContext)

### Paso 4.1 - AsyncStorage: el `localStorage` del móvil

`src/storage/contadorStorage.js` concentra las operaciones con
`@react-native-async-storage/async-storage`:

* Clave: `@react_native_dam/contador`.
* `leerContador()`: `getItem`, convierte a número con `Number()` y devuelve
  `null` si no hay valor o está corrupto.
* `guardarContador(valor)`: `setItem` guardando `String(valor)`, porque
  AsyncStorage solo almacena strings.
* `borrarContador()`: `removeItem`.
* Todas las funciones son `async` y capturan errores con `try/catch` y
  `console.warn`.

En web AsyncStorage se apoya en `localStorage` del navegador. En este proyecto
la persistencia se aplica al contador global, pero **no se muestra ningún texto
de carga ni botón de reinicio** en la interfaz porque `react-dam` no los tenía.

### Paso 4.2 - Expo Secure Store: datos sensibles cifrados

`expo-secure-store` está instalado y declarado en los plugins de `app.json`,
pero **no se usa** en la lógica actual: la app no guarda contraseñas, tokens ni
datos sensibles. Queda disponible para futuros datos que necesiten cifrado.
Su API equivalente sería `SecureStore.getItemAsync` / `setItemAsync` /
`deleteItemAsync`, también asíncrona.

### Paso 4.3 - Comparativa: AsyncStorage vs Expo Secure Store

| Aspecto | AsyncStorage | Expo Secure Store |
| :--- | :--- | :--- |
| Tipo de dato | Texto (strings); para números u objetos hay que convertir con `String`/`JSON.stringify`. | Texto. |
| Seguridad | Sin cifrado; adecuado para preferencias y datos no sensibles. | Cifrado por el sistema (Keychain/Keystore). |
| Tamaño | Mayor capacidad, sin límite estricto de 2 KB por entrada. | Límite práctico pequeño por valor. |
| Uso en este proyecto | Contador global (`contadorStorage.js`). | No usado; solo instalado como material del tema. |
| Web | Usa `localStorage`. | No aplica de forma nativa en web. |

### Paso 4.4 - Estado global con `useContext` (sin librerías externas)

* `src/context/CountContext/CountContext.js`: `createContext(null)`.
* `src/context/CountContext/CountProvider.js`: mantiene `count` con
  `useState`, lo carga de AsyncStorage y lo guarda al cambiar. Publica
  `{ count, setCount, reiniciar, cargando }`.
* `src/customhooks/useCount.js`: envuelve `useContext(CountContext)` y lanza un
  error claro si se usa fuera de `<CountProvider>`.
* `src/components/ContadorGlobal.js`: lee `{ count, setCount }` con `useCount` y
  pinta únicamente `-`, `Valor: {count}` y `+`.
* `app/_layout.js`: monta `<CountProvider>` por encima del `Stack` para que
  todas las pantallas compartan el valor.

`reiniciar` y `cargando` siguen existiendo en el Provider como parte del
ejercicio del tema, pero `ContadorGlobal` no los muestra porque el original no
tenía botón de reinicio ni mensaje de carga.

### Paso 4.5 - Patrón: leer al montar y guardar al cambiar

`CountProvider` implementa el patrón con dos efectos y una bandera:

1. **Leer al montar**: el primer `useEffect` llama a `leerContador()`. Si hay
   valor guardado, actualiza el estado; después marca `cargado = true`.
2. **Guardar al cambiar**: el segundo `useEffect` observa `[count, cargado]` y
   solo guarda cuando `cargado` es `true`, evitando escribir un 0 antes de
   terminar la lectura inicial.
3. **Reinicio**: `reinicioPendiente` evita que el efecto de guardado reescriba
   el valor después de un reinicio.
4. **Setter funcional**: `setCount` acepta valor o función, igual que
   `useState`, para que los botones puedan usar `setCount((valor) => valor + 1)`.

**Comprobación**: en `/contadorglobal/1` pulsa `+` varias veces, cambia a
`/contadorglobal/2` y verifica que se mantiene el mismo valor; recarga la
página y comprueba que se conserva. En web se puede ver en
`localStorage['@react_native_dam/contador']`.

---

## Tema 5: TanStack Query (React Query)

### Paso 5.1 - El problema de pedir datos a mano

En `react-dam`, `RickYMortyList.jsx` pedía los personajes con `useEffect` +
`fetch` + `useState`, sin estados de carga ni error ni caché compartida. Aquí
la petición se gestiona con `useQuery` de TanStack Query: caché por clave,
reintentos, estados `isPending`/`isFetching`/`isError` y `refetch`. La interfaz
visible se mantiene fiel al original: solo título, tarjetas, botones y página.

### Paso 5.2 - `QueryClient` y `QueryClientProvider` en la raíz

En `app/_layout.js`:

```js
const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});
```

El cliente se crea una sola vez fuera del componente para no perder la caché
entre renders. `<QueryClientProvider client={clienteConsultas}>` envuelve a
`CountProvider` y a la navegación.

### Paso 5.3 - `useQuery`: leer datos de una API

`src/components/RickYMortyList.js`:

* URL: `https://rickandmortyapi.com/api/character/?page=${pagina}`.
* `pedirPersonajes(pagina)`: hace `fetch`, lanza error si `!respuesta.ok` y
  devuelve el JSON.
* `useQuery` con `queryKey: ['personajes', page]`, `queryFn` y
  `staleTime: 5 * 60 * 1000`.
* `data.results` alimenta la `FlatList`; `data` es `undefined` hasta la
  primera respuesta.
* La paginación mantiene el estado local `page`: `Anterior` hace
  `Math.max(1, page - 1)` y está deshabilitado en `page === 1`; `Siguiente`
  hace `page + 1`.
* Los estados de carga, error y actualización **no se pintan** para no añadir
  elementos que no existen en la interfaz original.

### Paso 5.4 - `useMutation`: crear, modificar o borrar datos

No se usa. La app solo hace lecturas (`GET`) de la API de Rick y Morty; los
contadores funcionan con estado local/contexto y no envían datos a ningún
servidor. Si se añadiera una acción de escritura, se usaría `useMutation` con
invalidación de la consulta correspondiente (`queryClient.invalidateQueries`).

### Paso 5.5 - Cuándo usar cada herramienta

| Necesidad | Herramienta usada en el proyecto |
| :--- | :--- |
| Estado local de un componente | `useState` (`Contador`, `page` en Rick y Morty). |
| Estado compartido entre pantallas | `useContext` + `CountProvider`. |
| Persistencia local | AsyncStorage en `contadorStorage.js`. |
| Leer datos remotos con caché | `useQuery` en `RickYMortyList`. |
| Crear/modificar/borrar en servidor | No aplica; se usaría `useMutation`. |
| Reintentar al volver a primer plano | `useAppState` + `refetch()` en Rick y Morty (Tema 6). |

---

## Tema 6: Área segura, teclado y ciclo de vida

### Paso 6.1 - `SafeAreaView` (área segura)

* `app/_layout.js` monta `SafeAreaProvider` con `initialMetrics` para evitar
  parpadeos mientras se miden las áreas seguras.
* `src/layouts/MainLayout.js` envuelve toda la pantalla con `SafeAreaView`
  importado de `react-native-safe-area-context` y `edges={['top', 'bottom']}`.
  Se usa el paquete de safe-area-context, no el `SafeAreaView` obsoleto de
  `react-native`.

### Paso 6.2 - `useSafeAreaInsets`: los márgenes en números

`src/components/InfoAreaSegura.js` muestra los cuatro valores numéricos
(`top`, `right`, `bottom`, `left`) que devuelve `useSafeAreaInsets()`. Es un
componente de apoyo del temario: **no está montado en ninguna pantalla** del
clon porque `react-dam` no mostraba ese panel. En web los cuatro valores son 0;
en móvil con notch/barra de gestos permiten ajustar diseños propios con números.

### Paso 6.3 - `KeyboardAvoidingView` y `Platform`

* **`KeyboardAvoidingView`**: no se usa porque el clon no tiene campos de texto
  ni formularios. Si se añadieran, envolvería el contenido para que el teclado
  no lo tape.
* **`Platform`**: se usa en:
  * `MainLayout`: navegación en `View` normal en web y `ScrollView` horizontal
    en móvil; fondo transparente en web.
  * `app/_layout.js`: fondos transparentes en el tema de navegación y en
    `contentStyle` cuando `Platform.OS === 'web'`.
  * `app/(tabs)/_layout.js`: ocultar la barra de pestañas en web.
  * `src/theme/tipografia.js`: pila de fuente monospace por plataforma.
  * `src/theme/web.js`: `webData` solo devuelve `dataSet` en web.
* El `ScrollView` de `MainLayout` configura `keyboardShouldPersistTaps="handled"`
  y `keyboardDismissMode` (`interactive` en iOS, `on-drag` en el resto).

### Paso 6.4 - Ciclo de vida con `AppState`

`src/customhooks/useAppState.js`:

* Guarda el estado actual con `useState(AppState.currentState)`.
* Se suscribe a `AppState.addEventListener('change', ...)` en un `useEffect`.
* Limpia la suscripción con `suscripcion.remove()` al desmontar.

`RickYMortyList` usa el hook: guarda el estado anterior en un `useRef` y, cuando
la app pasa de otro estado a `'active'`, llama a `refetch()` para actualizar la
página actual. Esta recarga es invisible: no se muestra ningún texto de
`AppState` ni contador de recargas, porque esas demos se retiraron de la UI.

---

## Tema 7: Compilar la app y obtener el APK (build local)

### Paso 7.1 - Por qué compilar: Expo Go no es tu app final

Expo Go sirve para desarrollar, pero un APK propio es el que se instala como
aplicación independiente. La publicación web en GitHub Pages (Tema 8) no
necesita APK. En este repositorio la configuración nativa está preparada, pero
la compilación Android no se ejecutó como parte del despliegue web.

### Paso 7.2 - Preparar el entorno local: Android Studio, SDK y JDK

Para compilar en local hace falta Android Studio con el SDK de Android, un JDK
compatible y las variables de entorno (`ANDROID_HOME`, `JAVA_HOME`) o el
asistente de configuración de Expo. Opcionalmente se puede usar un emulador o
un dispositivo conectado por USB con depuración activada.

### Paso 7.3 - Configurar `app.json` y generar las carpetas nativas

`app.json` contiene la configuración de la app:

* `name`, `slug`, `scheme`, `version`, `orientation`, `icon`.
* `ios.supportsTablet` y `ios.bundleIdentifier`.
* `android.package`, `android.versionCode` y `android.adaptiveIcon`.
* `web.favicon`, `web.output: "static"`, `web.bundler: "metro"`.
* `experiments.baseUrl: "/react-native-dam"`.
* `plugins`: `expo-router`, `expo-status-bar`, `expo-secure-store`.

Las carpetas `android/` e `ios/` no se editan a mano ni están versionadas; se
generan con Continuous Native Generation:

```bash
npm run prebuild:android      # npx expo prebuild --platform android
```

### Paso 7.4 - Compilar el APK en local con Expo CLI o Gradle

Flujos preparados en `package.json`:

```bash
npm run android:device        # compilar e instalar en un dispositivo conectado
npm run prebuild:android      # generar la carpeta android/
npm run apk:release           # cd android && gradlew assembleRelease
```

El script `apk:release` ejecuta Gradle en la carpeta `android/` generada
previamente; en Windows puede requerirse usar `gradlew.bat` o la terminal
adecuada. Requiere tener configurado el SDK de Android.

### Paso 7.5 - Pasar el APK al móvil e instalarlo

Una vez generado el APK (por ejemplo en
`android/app/build/outputs/apk/release/`), se instala en el dispositivo:

```bash
adb devices
adb install -r ruta/al/app-release.apk
```

También se puede copiar el APK al teléfono y abrirlo permitiendo la instalación
de fuentes desconocidas.

### Paso 7.6 (OPTIONAL) - Publicar en tiendas y actualizaciones OTA con EAS

El proyecto incluye `eas.json` para usar EAS en la nube. Flujos opcionales:

```bash
npx eas-cli build --platform android
npx eas-cli submit --platform android
npx eas-cli update
```

No son necesarios para el clon web ni para ejecutar la app con Expo Go. Para
este proyecto la publicación activa es la de GitHub Pages.

---

## Tema 8: Despliegue en GitHub Pages

### Paso 8.1 - `app.json`: salida web estática y ruta base (`baseUrl`)

Configuración web en `app.json`:

```json
"web": {
  "favicon": "./assets/favicon.png",
  "output": "static",
  "bundler": "metro"
},
"experiments": {
  "baseUrl": "/react-native-dam"
}
```

`expo export --platform web` genera una página HTML por ruta en `dist/`. Para
publicar en `https://jborregovedruna.github.io/react-native-dam/` los assets
deben resolverse bajo `/react-native-dam/`.

`npm run build:web:pages` ejecuta `expo export --platform web` y después
`node scripts/adaptar-pages.js`, que:

1. Crea `dist/.nojekyll` para que GitHub Pages no ignore `_expo/` (Jekyll
   descarta carpetas que empiezan por `_`).
2. Copia `+not-found.html` a `404.html` para que las rutas desconocidas
   devuelvan la página 404 personalizada.
3. Duplica cada `ruta.html` en `ruta/index.html` para que Pages sirva
   `/contador` o `/contadorcustom` sin extensión.
4. Duplica la ruta dinámica `contadorglobal/[id].html` en
   `contadorglobal/1/index.html` y `contadorglobal/2/index.html`, que son los
   ids enlazados desde la cabecera.

Además, `app/+html.js` fija el título de la página (`primeraclasedam`, como el
original) y carga el CSS global que reproduce `react-dam`.

### Paso 8.2 - Activar GitHub Pages con origen «GitHub Actions»

En el repositorio `JborregoVedruna/react-native-dam`, la publicación de Pages
está configurada con origen **GitHub Actions**. No se usa la rama `gh-pages` ni
subida manual de `dist/`: el workflow oficial de Pages se encarga de construir
y desplegar.

### Paso 8.3 - La pipeline de despliegue (GitHub Actions)

Archivo `.github/workflows/deploy-pages.yml`:

* Disparadores: `push` a `master` y `workflow_dispatch`.
* Permisos: `contents: read`, `pages: write`, `id-token: write`.
* Concurrencia: grupo `pages`, `cancel-in-progress: false`.
* Job `build`:
  1. `actions/checkout@v7`.
  2. `actions/setup-node@v7` con Node 22 y caché de npm.
  3. `npm ci`.
  4. `npm run build:web:pages` (exporta y adapta `dist/`).
  5. `actions/configure-pages@v6`.
  6. `actions/upload-pages-artifact@v5` con `path: dist` e
     `include-hidden-files: true` para incluir `.nojekyll`.
* Job `deploy`:
  1. Depende de `build`.
  2. Entorno `github-pages`.
  3. `actions/deploy-pages@v5`.

### Paso 8.4 - Comprobar el resultado y fallos típicos

URL publicada: `https://jborregovedruna.github.io/react-native-dam/`.

Comprobaciones realizadas tras el despliegue del commit
`44bbf41` (workflow `50048507208`, conclusión `success`):

| URL | Resultado |
| :--- | :--- |
| `/` | 200; muestra `BIENVENIDOS A MI PAGINA DE APUNTES`. |
| `/contador/` | 200; tarjeta con `Valor` y `+`. |
| `/contadorcustom/` | 200; `-`, `+` y `reset`. |
| `/rickymorty/` | 200; lista y paginación. |
| `/contadorglobal/1/` y `/contadorglobal/2/` | 200; contador global compartido. |
| Cualquier URL inexistente | 404 con la página `ERROR 404`. |

Fallos típicos y solución:

* **Página en blanco o assets 404**: revisar que `experiments.baseUrl` coincide
  con el nombre del repositorio (`/react-native-dam`) y que existe
  `dist/.nojekyll`.
* **Ruta sin barra final o 404 en rutas conocidas**: regenerar con
  `npm run build:web:pages` para crear las carpetas `ruta/index.html`.
* **Parámetros dinámicos sin resolver en el HTML estático**: es normal en la
  exportación; el id se rellena al hidratar JavaScript. Para que Pages sirva
  `/contadorglobal/1` y `/contadorglobal/2` existen las copias generadas por
  `adaptar-pages.js`.
* **Error en el workflow**: revisar la pestaña Actions del repositorio; el
  job `build` muestra el error de exportación o de adaptación y el job `deploy`
  solo se ejecuta si `build` termina bien.

---

## Tema 9: Componentes extra, animaciones y gestos

La interfaz final es fiel a `react-dam`, por lo que no muestra los componentes
de demostración que se añadieron durante el temario. Varios de ellos existen en
`src/components/DemoNativos.js` y `src/components/DemoFlexbox.js`, pero no están
importados ni montados en ninguna pantalla.

### Paso 9.1 - `<Button>`: el botón prefabricado

`DemoNativos.js` incluye un ejemplo de `<Button>` prefabricado (solo `title`,
`onPress`, `color` y `disabled`, sin estilos propios), pero no se usa en la app.
Para la interfaz se usa `Boton.js` basado en `Pressable`, que permite el estilo
redondeado, hover, foco y tamaño exacto del original.

### Paso 9.2 - `<Switch>`: interruptor booleano

El ejemplo con `<Switch>` controlado (`value` + `onValueChange`) está en
`DemoNativos.js` como material del tema, pero no se monta en ninguna pantalla
porque `react-dam` no tiene interruptores.

### Paso 9.3 - `<ImageBackground>`: imagen de fondo

`DemoNativos.js` contiene un ejemplo con `ImageBackground` usando
`assets/icon.png`, `resizeMode="cover"` y una capa semitransparente con texto.
No forma parte de la interfaz final.

### Paso 9.4 - `<ActivityIndicator>`: rueda de carga

`DemoNativos.js` simula una carga de 1,4 s con `ActivityIndicator`. En la app
real, `RickYMortyList` usa `useQuery` y podría mostrar `isPending`/`isFetching`,
pero no se pinta ningún indicador para respetar el diseño original. Tampoco se
muestra el estado de carga del contador global.

### Paso 9.5 - `<StatusBar>`: la barra del sistema

`app/_layout.js` monta `<StatusBar style="dark" />` de `expo-status-bar` para
que los iconos del sistema se vean oscuros sobre fondo claro. `DemoNativos.js`
tiene además un ejemplo de ocultar/mostrar la barra con estado, que no está
montado en la app.

### Paso 9.6 - `<Modal>`: ventana superpuesta

`DemoNativos.js` incluye un modal transparente con `visible`,
`onRequestClose` y botones para cerrarlo. No se usa en la interfaz final porque
el original no tiene ventanas modales.

### Paso 9.7 - `<RefreshControl>`: deslizar hacia abajo para actualizar

`MainLayout` acepta las props opcionales `refrescando` y `onRefrescar` y monta
un `<RefreshControl>` en el `ScrollView` solo cuando se pasa `onRefrescar`.
Ninguna pantalla actual pasa esa prop, por lo que no aparece el gesto de
recargar; el original tampoco lo tenía.

### Paso 9.8 - Animaciones con `react-native-reanimated`

`src/components/Contador.js` añade un rebote al valor cuando cambia:

* `useSharedValue` para `escala` y `desplazamientoY`.
* `useAnimatedStyle` para aplicar `translateY` y `scale`.
* En un `useEffect` sobre `count`, `withSequence` + `withTiming` +
  `withSpring` hacen crecer el número y devolverlo a su sitio.
* Se salta el primer render con un `useRef` para no animar al montar.

El texto animado es `Animated.Text` y conserva el color verde/rojo según par o
impar. La animación es una mejora interna del tema que no cambia la estructura
visual del contador original.

### Paso 9.9 - Gestos con `react-native-gesture-handler` + Reanimated

* `app/_layout.js` importa `'react-native-gesture-handler'` al principio y
  envuelve la app en `GestureHandlerRootView`.
* `src/components/TarjetaArrastrable.js` define un `Gesture.Pan()` con
  `activeOffsetX([-12, 12])`, actualiza un shared value con `changeX` en
  `onUpdate` y vuelve al centro con `withSpring(0)` en `onEnd`.
* `TarjetaArrastrable` se usa dentro de `DemoNativos.js`, que no está montado en
  las pantallas del clon. Se conserva como ejemplo funcional del temario y no
  aparece en la interfaz final.

---

## Resumen de lo que se muestra y lo que queda como material del temario

**Visible en la app (fiel a `react-dam`)**

* Home con la bienvenida en tarjeta grande.
* Contador local con `+` y valor verde/rojo con rebote.
* Contador Custom con `-`, `+`, `reset`.
* Contador global con `-`, valor y `+`, compartido y persistido.
* Rick y Morty con título, rejilla de tarjetas, `Anterior`/`Siguiente` y
  `pagina: N`.
* Cabecera con marca `MyApp`, cinco enlaces y pie `Derechos reservados..`.
* 404 con `ERROR 404`.
* En web: aspecto de `react-dam`, sin barra inferior de pestañas y con tema
  oscuro si el sistema lo pide.

**Conservado en código pero no visible**

* `DemoFlexbox.js`, `DemoNativos.js`, `InfoAreaSegura.js` y
  `TarjetaArrastrable.js` como material de los temas 3, 6 y 9.
* `expo-secure-store` instalado sin uso.
* Persistencia del contador global, `useQuery`, `useAppState` y rebote de
  Reanimated integrados internamente sin añadir textos ni controles a la UI.
* `RefreshControl` opcional en `MainLayout` sin activar.
