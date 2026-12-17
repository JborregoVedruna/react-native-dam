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
| `tema-0` | Crear el proyecto e instalar dependencias | ✅ en la rama `tema-0` |
| `tema-1` | Navegación con Expo Router | ✅ en la rama `tema-1` |
| `tema-2` | Componentes nativos | ✅ en la rama `tema-2` |
| `tema-3` | Estilos y Flexbox | ✅ en la rama `tema-3` |
| `tema-4` | Persistencia local | ✅ en la rama `tema-4` |
| `tema-5` | TanStack Query | ✅ en la rama `tema-5` |
| `tema-6` | Área segura, teclado y ciclo de vida | ✅ en la rama `tema-6` |
| `tema-7` | Compilar el APK | ✅ en la rama `tema-7` |
| `tema-8` | Despliegue en GitHub Pages | ✅ en la rama `tema-8` |
| `tema-9` | Componentes extra, animaciones y gestos | ✅ en la rama `tema-9` |

---

## Tema 0: Crear el proyecto e instalar dependencias

### Paso 0.1 — Requisitos previos

Antes de escribir código hay que preparar el entorno:

* **Node.js LTS** (22 o superior: es lo que exige Expo SDK 58). Incluye `npm` y `npx`.
* **Git** para clonar el repositorio.
* **Un editor**: VS Code con las extensiones *Expo Tools* y *React Native Tools*.
* **Expo Go** en el móvil (App Store o Google Play) para probar la app escaneando un QR. No es una extensión del editor: es la app del teléfono.
* **Emuladores**: solo si quieres probar sin teléfono físico (se explica en el paso OPTIONAL final del tema).

```bash
node -v        # debe ser v22 o superior
npm -v
git --version
```

Aplicado en este proyecto:

* `.nvmrc` fija la versión de Node (`22`) para quien use `nvm`.
* `package.json` añade `"engines": { "node": ">=22" }`.

**Comprobación:** `node -v` muestra una versión 22 o superior.

### Paso 0.2 — Crear el proyecto con `create-expo-app` y elegir plantilla

`npx` descarga y ejecuta la herramienta oficial sin instalarla de forma global:

```bash
npx create-expo-app@latest react-native-dam --template blank
```

Plantillas disponibles:

| Plantilla | Qué crea |
| :--- | :--- |
| `default` | Expo Router, TypeScript y una pantalla de ejemplo. |
| `blank` | Proyecto mínimo en JavaScript con `App.js` y sin navegación. **La usada aquí.** |
| `blank-typescript` | Igual que `blank` pero con TypeScript. |
| `tabs` | Proyecto con pestañas ya configuradas con Expo Router. |
| `bare-minimum` | Proyecto mínimo que además genera las carpetas nativas `android/` e `ios/`. |

En este repositorio el comando ya se ejecutó en `master` (commit *«Initial
commit»* de la plantilla, más el paso base 1 de la guía). En esta rama no se
repite: se documenta para poder reconstruir el proyecto desde cero. Lo que sí
se aplica en este repositorio son los pasos siguientes (dependencias, scripts y
estructura).

**Comprobación:** tras el comando aparecen `package.json`, `app.json`,
`assets/`, `node_modules/` y `App.js`.

### Paso 0.3 — Instalar librerías con `npx expo install`

> ⚠️ **Regla de oro:** usa siempre `npx expo install <paquete>` en lugar de
> `npm install <paquete>`. Expo consulta la versión del SDK (58) y elige la
> versión compatible de cada librería; con `npm install` podrías romper la
> compilación nativa.

```bash
npx expo install @react-native-async-storage/async-storage expo-secure-store \
  @tanstack/react-query react-native-reanimated react-native-worklets \
  react-native-gesture-handler
```

Se instalan las librerías que usan los temas 4, 5 y 9 del temario:

| Paquete | Para qué | Tema |
| :--- | :--- | :--- |
| `@react-native-async-storage/async-storage` | Persistir el contador global en el dispositivo. | 4 |
| `expo-secure-store` | Guardar secretos cifrados (en este clon no se usa: ver Tema 4). | 4 |
| `@tanstack/react-query` | Caché y estados de peticiones a la API. | 5 |
| `react-native-reanimated` | Animaciones en el hilo nativo. | 9 |
| `react-native-worklets` | Requisito de Reanimated 4. | 9 |
| `react-native-gesture-handler` | Gestos nativos (arrastrar, pulsar…). | 9 |

`expo install` añade además el plugin `expo-secure-store` a `app.json`.

**Comprobación:** `npx expo-doctor` no marca dependencias incompatibles.

### Paso 0.4 — Arrancar el servidor: `npx expo start` y Expo Go

```bash
npx expo start        # o: npm start
```

* Aparece un **código QR**. En Android se escanea desde la app **Expo Go**; en
  iPhone, con la cámara del sistema.
* El móvil descarga el bundle por la red local y se activa **Fast Refresh**:
  cada cambio en el código se ve al instante en el teléfono.
* Teclas de la terminal: `a` abre Android, `i` abre iOS (solo macOS), `w` abre
  la versión web en el navegador y `r` recarga la app.

Aplicado en `package.json`: dos scripts extra que envuelven opciones útiles.

```json
"start:clear": "expo start --clear",
"start:tunnel": "expo start --tunnel"
```

* `npm run start:clear` limpia la caché de Metro (útil cuando un cambio no se
  refleja).
* `npm run start:tunnel` publica el servidor por un túnel, para cuando el móvil
  y el ordenador no están en la misma red.

**Comprobación:** el QR aparece y al abrirlo en Expo Go se ve la pantalla
«BIENVENIDOS A MI PAGINA DE APUNTES».

### Paso 0.5 — Estructura del proyecto: `app/` y `src/`

```text
react-native-dam/
├── app/                        # Solo pantallas: cada archivo es una ruta
│   ├── _layout.js              # Stack + proveedores globales
│   ├── index.js                # Ruta "/"
│   ├── contador.js             # Ruta "/contador"
│   ├── contadorcustom.js       # Ruta "/contadorcustom"
│   ├── contadorglobal/[id].js  # Ruta "/contadorglobal/:id"
│   ├── rickymorty.js           # Ruta "/rickymorty"
│   └── +not-found.js           # Ruta 404
├── src/                        # Código que NO es una ruta
│   ├── components/             # Boton, Contador, ContadorCustom, ContadorGlobal, RickYMortyList
│   ├── context/                # CountContext y CountProvider
│   ├── customhooks/            # useCounter
│   ├── data/                   # Datos estáticos (navegacion.js)
│   ├── layouts/                # MainLayout
│   └── theme/                  # colores.js
├── assets/                     # Icono, splash e imágenes
├── app.json                    # Configuración de la app
└── package.json                # Scripts y dependencias
```

Regla: **`app/` solo contiene pantallas**; todo lo demás va en `src/` para que
Expo Router no lo convierta en una URL. Crear un archivo puntual es crear una
ruta.

Aplicado en este paso: los enlaces del menú que estaban dentro de
`MainLayout.js` se han movido a `src/data/navegacion.js`
(`ENLACES_NAVEGACION`), un ejemplo de dato que no es pantalla y debe vivir en
`src/`.

**Comprobación:** `npm run build:web` sigue generando las mismas rutas.

### Paso 0.6 — Dependencias clave del temario

Resumen de las librerías del curso y dónde se usan en este clon:

| Grupo | Paquetes | En este proyecto | Tema |
| :--- | :--- | :--- | :--- |
| Navegación y área segura | `expo-router`, `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants`, `expo-status-bar` | `app/_layout.js`, `app/` y `MainLayout` | 1 |
| Almacenamiento local | `@react-native-async-storage/async-storage` | Se usa en la rama `tema-4` | 4 |
| Almacenamiento seguro | `expo-secure-store` | Instalado pero no usado (ver rama `tema-4`) | 4 |
| Datos de API | `@tanstack/react-query` | Se usa en la rama `tema-5` | 5 |
| Animaciones y gestos | `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler` | Se usan en la rama `tema-9` | 9 |
| Estilos con Tailwind (opcional) | `nativewind`, `tailwindcss` | No se instalan: el clon usa `StyleSheet` (ver rama `tema-3`) | 3 |
| Web | `react-dom`, `react-native-web`, `@expo/metro-runtime` | Necesarios para `npm run web` y `npm run build:web` | 8 |

`expo-router`, `react-native-safe-area-context`, `react-native-screens`,
`expo-linking`, `expo-constants` y `expo-status-bar` ya venían instalados en
`master` (paso base 2); el resto se instaló en el paso 0.3.

**Comprobación:** `npm ls --depth=0` lista todos los paquetes sin errores.

### Paso 0.7 (OPTIONAL) — Emulador de Android con Android Studio (AVD)

Solo hace falta si no tienes un teléfono Android a mano:

1. Instala **Android Studio** desde <https://developer.android.com/studio> y, en
   su asistente, deja marcados **Android SDK**, **Android Emulator** y
   **Android SDK Command-line Tools**.
2. Comprueba que la virtualización está activada en la BIOS/UEFI (WHPX en
   Windows, Hypervisor.framework en macOS, KVM en Linux).
3. Abre **More Actions → Virtual Device Manager → Create device**, elige un
   perfil de teléfono (por ejemplo Pixel) y una imagen del sistema Android
   (API reciente), termina el asistente y arranca el emulador con *play*.
4. Con el emulador encendido, ejecuta `npx expo start` y pulsa `a` (o
   `npm run android`). Expo instala Expo Go automáticamente en el emulador y
   abre la app.

**Comprobación:** `adb devices` lista el emulador (`emulator-5554 device`) y la
app se abre en él.

---

## Tema 1: Navegación con Expo Router

### Paso 1.1 — Enrutamiento basado en archivos (`app/`)

En Expo Router no hay una tabla de rutas: **cada archivo dentro de `app/` es
una URL**.

| Archivo | URL |
| :--- | :--- |
| `app/index.js` | `/` |
| `app/contador/index.js` | `/contador` |
| `app/contadorcustom.js` | `/contadorcustom` |
| `app/contadorglobal/[id].js` | `/contadorglobal/1`, `/contadorglobal/2`… |
| `app/rickymorty.js` | `/rickymorty` |
| `app/+not-found.js` | cualquier URL desconocida (404) |

* Un archivo `index.js` dentro de una carpeta responde a la URL de la carpeta:
  `app/contador/index.js` → `/contador`.
* Los segmentos dinámicos van entre corchetes: `app/contadorglobal/[id].js`
  responde a `/contadorglobal/:id` y el valor se lee con `useLocalSearchParams()`.
* `+not-found.js` es el comodín: equivale al `path: '*'` de react-dam.
* Los archivos fuera de `app/` (todo `src/`) no crean rutas.

Aplicado en este paso: `app/contador.js` se ha movido con `git mv` a
`app/contador/index.js` (la URL `/contador` no cambia). Así la carpeta
`contador/` queda preparada para colgarle subrutas, por ejemplo
`app/contador/detalle.js` → `/contador/detalle`.

**Comprobación:** `npm run build:web` muestra la ruta `/contador` igual que
antes y `/contador` sigue cargando la pantalla del contador.

### Paso 1.2 — Configuración global en `_layout.js`

`app/_layout.js` **no es una pantalla ni tiene URL propia**: es el envoltorio
que se renderiza alrededor de todas las rutas. Aquí se declara el `<Stack>` que
apila las pantallas (con su animación de entrada/salida y su botón «Atrás») y
se montan los proveedores globales:

* `SafeAreaProvider` (márgenes seguros del dispositivo).
* `CountProvider` (contexto del contador global).
* `<StatusBar />` de `expo-status-bar`.

```jsx
<Stack
  screenOptions={{
    headerShown: false,                         // cada pantalla pinta su MainLayout
    contentStyle: { backgroundColor: colores.fondo },
  }}
>
  <Stack.Screen name="index" options={{ title: 'Inicio' }} />
  <Stack.Screen name="contador/index" options={{ title: 'Contador' }} />
  <Stack.Screen name="contadorcustom" options={{ title: 'Contador custom' }} />
  <Stack.Screen name="contadorglobal/[id]" options={{ title: 'Contador global' }} />
  <Stack.Screen name="rickymorty" options={{ title: 'Rick y Morty' }} />
  <Stack.Screen name="+not-found" options={{ title: 'Página no encontrada' }} />
</Stack>
```

`name` es el nombre del archivo dentro de `app/` sin la extensión (y las
subcarpetas con `/`). `options.title` se usa en la cabecera nativa y en el
título de la página web; aquí la cabecera nativa está oculta (`headerShown:
false`) porque `MainLayout` dibuja la suya propia, pero los títulos quedan
registrados.

> ⚠️ Cuando la documentación habla de un *navigator* («navegador»), **no se
> refiere al navegador web** sino al componente que gestiona la navegación: el
> `Stack`, las `Tabs` o el `Drawer`.

**Comprobación:** `npm run build:web` sigue sacando las 7 rutas y el HTML de
`/` mantiene el título de la pestaña.

### Paso 1.3 — Stack, Tabs y Drawer: tres formas de navegar

Expo Router no tiene una única forma de navegar: se monta un **layout** (un
*navigator*) y ese layout decide cómo se presentan las pantallas.

| Layout | Aspecto en pantalla | Cuándo usarlo |
| :--- | :--- | :--- |
| **Stack** | Pila: una pantalla encima de otra, con cabecera, botón «Atrás» y animación al entrar y salir. | Flujo lista → detalle y pantallas que se abren sobre la anterior. Es el de `app/_layout.js`. |
| **Tabs** | Barra fija (normalmente abajo) con secciones hermanas; cada pestaña mantiene su historial. | Secciones de primer nivel que se cambian todo el rato: Inicio, Contador, Custom, Rick y Morty. |
| **Drawer** | Panel lateral deslizante que se abre con un gesto o con el botón de la cabecera. | Muchas secciones o menú de hamburguesa. |

Lo habitual es **combinarlos**: el `Stack` raíz contiene una pantalla `(tabs)` y
dentro de la carpeta `(tabs)` va otro `_layout.js` con las pestañas. Es lo que
se ha aplicado en este paso:

```text
app/
├── _layout.js                 # Stack raíz + proveedores
├── (tabs)/                    # Grupo: los paréntesis NO añaden nada a la URL
│   ├── _layout.js             # <Tabs> con las 4 pestañas
│   ├── index.js               # "/"            (pestaña Inicio)
│   ├── contador/index.js      # "/contador"    (pestaña Contador)
│   ├── contadorcustom.js      # "/contadorcustom"
│   └── rickymorty.js          # "/rickymorty"
├── contadorglobal/[id].js     # "/contadorglobal/1" (se apila sobre las pestañas)
└── +not-found.js              # 404
```

```jsx
// app/(tabs)/_layout.js
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colores.acentoFuerte }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="contador/index" options={{ title: 'Contador' }} />
      <Tabs.Screen name="contadorcustom" options={{ title: 'Custom' }} />
      <Tabs.Screen name="rickymorty" options={{ title: 'Rick y Morty' }} />
    </Tabs>
  );
}
```

Se movieron las cuatro pantallas con `git mv` (la URL no cambia) y en
`app/_layout.js` el `Stack` ahora solo declara `(tabs)`, `contadorglobal/[id]` y
`+not-found`.

**Drawer (no implementado).** Se importa de `expo-router/drawer` y sustituiría
al `Stack` raíz:

```jsx
import { Drawer } from 'expo-router/drawer';

<Drawer>
  <Drawer.Screen name="(tabs)" options={{ title: 'Inicio' }} />
  <Drawer.Screen name="contadorglobal/[id]" options={{ title: 'Contador global' }} />
</Drawer>
```

No se ha aplicado porque añade complejidad sin aportar nada a este clon, y la
app ya tiene su menú en `MainLayout`; además el Drawer necesita
`react-native-reanimated`, `react-native-worklets` y `react-native-gesture-handler`
(se usan en la rama `tema-9`).

**Comprobación:** `npm run build:web` termina sin errores y las URLs `/`,
`/contador`, `/contadorcustom` y `/rickymorty` siguen siendo las mismas.

### Paso 1.4 — Navegación imperativa y declarativa

Hay dos formas de moverse entre pantallas:

* **Imperativa (desde código):** `router.push('/ruta')` navega a una ruta,
  `router.back()` vuelve a la anterior, `router.replace('/ruta')` sustituye la
  actual y `router.push({ pathname, params })` envía parámetros.
* **Declarativa (con componentes):** `<Link href="/ruta">` es un enlace; con
  `asChild` aplica su comportamiento al hijo (`<Pressable>`, `<Text>`…).

```jsx
import { router, Link } from 'expo-router';

// Imperativa: dentro de un onPress
<Pressable onPress={() => router.push('/contador')}>
  <Text>Ir al contador</Text>
</Pressable>
<Pressable onPress={() => router.back()}>
  <Text>Volver</Text>
</Pressable>

// Declarativa
<Link href="/rickymorty" asChild>
  <Pressable><Text>Ir a Rick y Morty</Text></Pressable>
</Link>
```

Aplicado en `app/(tabs)/index.js` (Home): se han añadido tres botones, dos que
usan `router.push()` y `router.back()` y un tercero con `<Link asChild>`.
El menú de `MainLayout` ya usaba `<Link>` para todas sus entradas.

**Comprobación:** desde `/`, pulsar «Ir al contador» lleva a `/contador`;
«Volver a la pantalla anterior» regresa a `/`; «Ir a Rick y Morty» abre
`/rickymorty`.

### Paso 1.5 — Parámetros de ruta (`useLocalSearchParams`)

Para enviar datos a otra pantalla se pasan como parámetros de ruta y la
pantalla de destino los lee con `useLocalSearchParams()` (siempre llegan como
`string`, o array de `string` si el parámetro se repite):

```jsx
// Pantalla que navega: "/contadorglobal/2"
router.push({ pathname: '/contadorglobal/[id]', params: { id: '2' } });
// Equivale a: router.push('/contadorglobal/2')

// Pantalla de destino: app/contadorglobal/[id].js
import { useLocalSearchParams } from 'expo-router';
const { id } = useLocalSearchParams();   // "2"
```

Aplicado en `app/(tabs)/index.js` (Home): se ha añadido un `TextInput` para
escribir el id y un botón que ejecuta
`router.push({ pathname: '/contadorglobal/[id]', params: { id } })`.
La pantalla `app/contadorglobal/[id].js` ya leía el parámetro con
`useLocalSearchParams()` (el equivalente a `useParams()` de react-dam) y lo
muestra: «Este es el contador con id: …».

**Comprobación:** en `/`, escribir `7` y pulsar «Ir a /contadorglobal/7»; se
abre la pantalla del contador global con «id: 7». Al cambiar el id (1 → 2) el
contador global conserva su valor porque el estado vive en el Provider.

---

## Tema 2: Componentes nativos

### Paso 2.1 — Contenedor `<View>` en lugar de `<div>`

En React Native **no existe HTML**: los componentes de `'react-native'` se
compilan a vistas nativas reales (`UIView` en iOS, `android.view` en Android).
El contenedor universal es `<View>`:

* Ya trae `display: 'flex'`, pero en móvil la dirección por defecto es
  **`flexDirection: 'column'`** (vertical), al revés que en la web (`row`).
* No hace scroll si el contenido se desborda (para eso está `<ScrollView>`).
* Como cualquier vista, admite `style` (objeto o array de objetos).

| Web (react-dam) | React Native |
| :--- | :--- |
| `<div style={{border: 'solid 1px black'}}>` | `<View style={styles.tarjeta}>` |
| `<main>`, `<header>`, `<footer>` | `<View>` / `<ScrollView>` con estilos |

Aplicado en este paso: se ha creado `src/components/Tarjeta.js`, un `<View>` con
borde redondeado, y los tres contadores (`Contador`, `ContadorCustom` y
`ContadorGlobal`) lo usan en lugar de repetir los estilos de la caja.

```jsx
// src/components/Tarjeta.js
export default function Tarjeta({ children, style }) {
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}
```

**Comprobación:** las tres tarjetas de contador se ven igual que antes y el
código de estilos de la caja solo existe una vez.

### Paso 2.2 — La regla de oro del `<Text>`

**Todo texto debe ir dentro de un `<Text>`.** En la web basta con escribir una
cadena dentro de un `<div>`; en React Native una cadena suelta dentro de un
`<View>` lanza un error en tiempo de ejecución («Text strings must be rendered
within a Text component») y la app se cierra.

* Equivalente a `<p>`, `<span>`, `<h1>`…: `<Text>`.
* Los textos no heredan estilos del contenedor (ver Tema 3): cada `<Text>` lleva
  sus propios `fontSize`, `color`, etc.
* Los números y variables también van dentro de `<Text>`: `<Text>Valor: {count}</Text>`.

No ha hecho falta corregir código: todas las pantallas y componentes del clon
ya envuelven sus textos en `<Text>`. Sirva como ejemplo `app/contadorglobal/[id].js`:

```jsx
<Text style={styles.id}>Este es el contador con id: {id}</Text>
```

**Comprobación:** `npm run build:web` compila sin avisos de texto suelto y la
app arranca sin errores en Expo Go.

### Paso 2.3 — Entrada de texto con `<TextInput>`

`<TextInput>` es el equivalente nativo a `<input>` (y `<textarea>`). Cambia la
forma de leer lo que se escribe:

| Web (`react-dam`) | React Native |
| :--- | :--- |
| `<input value={v} onChange={(e) => setV(e.target.value)} />` | `<TextInput value={v} onChangeText={setV} />` |
| `<textarea>` | `<TextInput multiline numberOfLines={4} />` |
| `type="password"` | `secureTextEntry` |
| — | `keyboardType="numeric"` / `"email-address"` / `"phone-pad"` |
| `placeholder` + CSS | `placeholder` + `placeholderTextColor` |

```jsx
const [nombre, setNombre] = useState('');

<TextInput
  value={nombre}
  onChangeText={setNombre}
  placeholder="Escribe tu nombre"
  placeholderTextColor={colores.textoSecundario}
  autoCapitalize="words"
/>
<Text>Hola, {nombre}</Text>
```

Aplicado en `app/index.js` (Home): se ha añadido un `<TextInput>` controlado
para el nombre y un `<Text>` de saludo que se actualiza al escribir. El
`accessibilityLabel` describe el campo a los lectores de pantalla.

**Comprobación:** en `/`, escribir en el campo actualiza el saludo «Hola, … 👋»
y, si se borra, vuelve el texto de ayuda.

### Paso 2.4 — Interacción táctil con `<Pressable>`

`<Pressable>` sustituye a `<button>` y a `onClick`. Todo lo táctil pasa por
`onPress`, y para el feedback visual se le puede pasar una **función** al
`style` que recibe `{ pressed }`:

```jsx
<Pressable
  onPress={() => confirmar()}
  style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
  android_ripple={{ color: 'rgba(124, 58, 237, 0.10)' }}
  hitSlop={8}
>
  <Text style={styles.textoBoton}>Confirmar</Text>
</Pressable>
```

| Prop | Para qué | Equivalente web |
| :--- | :--- | :--- |
| `onPress` | Acción al soltar tras pulsar. | `onClick` |
| `style={({ pressed }) => [...]}` | Cambia el estilo mientras se mantiene pulsado. | `:active` (CSS) |
| `android_ripple` | Onda de tinta Material en Android. | — |
| `hitSlop` | Amplía la zona táctil sin agrandar el botón. | — |
| `disabled` | Desactiva el botón (y bloquea `onPress`). | `disabled` |
| `accessibilityRole="button"` | Anuncia el rol a los lectores de pantalla. | `role="button"` |

Ojo: **`<Pressable>` no es un `<button>`**; no tiene texto propio, así que el
texto va dentro de un `<Text>`. Otra diferencia: en móvil no existe `:hover`,
por eso el estado pulsado se pinta con `pressed`.

Aplicado en `src/components/Boton.js`, que usan todos los contadores y los
botones de la app: se ha añadido `android_ripple`, `hitSlop={8}`,
`accessibilityState={{ disabled }}`, `overflow: 'hidden'` (para que la onda
respete las esquinas redondeadas) y altura mínima táctil de 44 px. El feedback
con `pressed` ya lo tenía.

**Comprobación:** al pulsar los botones `+`, `-` y `reset`, el botón cambia de
color mientras se mantiene pulsado y en Android aparece la onda.

### Paso 2.5 — Listas eficientes: `<ScrollView>`, `<FlatList>` y `<SectionList>`

En la web las listas se hacían con `.map()` dentro de un `<div>`. En React
Native hay tres componentes según el caso:

| Componente | Cuándo usarlo | Cómo se usa |
| :--- | :--- | :--- |
| `<ScrollView>` | Contenido corto o poco dinámico (formularios, ajustes, detalle). | Monta **todos** los hijos a la vez. |
| `<FlatList>` | Listas largas o dinámicas de elementos del mismo tipo (feed, mensajes, resultados). | **Virtualiza**: solo monta los elementos visibles. `data`, `keyExtractor`, `renderItem`. |
| `<SectionList>` | Elementos agrupados por categorías (temario por temas, agenda por días, ajustes). | Un `FlatList` con cabeceras: `sections: [{ titulo, data }]`, `renderSectionHeader`. |

Reglas prácticas:

* **No anides** una `FlatList`/`SectionList` dentro de un `ScrollView` en la
  misma dirección (rompe la virtualización y avisa). Por eso `MainLayout` tiene
  la prop `scroll={false}` y deja que la lista ocupe el cuerpo.
* El antiguo `ListView` está obsoleto: se sustituye por `FlatList` y
  `SectionList`.
* En `ScrollView` el estilo del contenido va en `contentContainerStyle` (no en
  `style`, que solo afecta al marco visible).

Aplicado en este paso: `app/index.js` (Home) usa `<SectionList>` agrupando las
secciones de la app en **Contadores**, **Datos y API** y **Navegación**. El
saludo y el `TextInput` del paso 2.3 pasan a `ListHeaderComponent`, las
categorías son cabeceras de sección (`renderSectionHeader`) y cada fila se
navega con `router.push(item.ruta)`. `MainLayout` recibe `scroll={false}`.

```jsx
<SectionList
  sections={SECCIONES}
  keyExtractor={(item) => item.id}
  ListHeaderComponent={cabecera}
  renderSectionHeader={({ section }) => <Text>{section.titulo}</Text>}
  renderItem={({ item }) => (
    <Pressable onPress={() => router.push(item.ruta)}>
      <Text>{item.etiqueta}</Text>
    </Pressable>
  )}
/>
```

`<FlatList>` ya se venía usando en `src/components/RickYMortyList.js` y
`<ScrollView>` en `MainLayout` y en la barra de navegación.

**Comprobación:** `npm run build:web` compila sin errores; en `/`, la lista
muestra las tres cabeceras y al pulsar cada fila abre su pantalla (incluida la
ruta 404). El saludo del `TextInput` sigue funcionando en la cabecera.

---

## Tema 3: Estilos y Flexbox en móvil

### Paso 3.1 — Flexbox por defecto en columna (`flexDirection: 'column'`)

En React Native **no hay CSS externo**: los estilos son objetos de JavaScript
que se crean con `StyleSheet.create()` y se aplican en la prop `style`. Se
puede pasar un objeto o un array (`style={[styles.base, activo && styles.activo]}`).

Flexbox funciona igual que en la web, pero con una diferencia clave: **toda
`<View>` es ya un contenedor Flex y su dirección por defecto es `column`**
(vertical), no `row` como en CSS web. Por eso no hace falta `display: 'flex'`,
y para poner cosas en fila hay que escribir `flexDirection: 'row'` de forma
explícita.

| CSS web | React Native (valor por defecto) |
| :--- | :--- |
| `display: block` apila en vertical | `View` con `flexDirection: 'column'` |
| `display: flex; flex-direction: row` | `flexDirection: 'row'` explícito |
| `justify-content: space-between` | `justifyContent: 'space-between'` |
| `align-items: center` | `alignItems: 'center'` |
| `gap: 8px` | `gap: 8` (soportado) |
| `flex: 1` | `flex: 1` |

Ojo con los ejes: en `column` el eje principal es el vertical
(`justifyContent` reparte arriba/abajo) y el cruzado el horizontal
(`alignItems` alinea izquierda/derecha); en `row` se intercambian.

Aplicado en este paso: se ha creado `src/components/DemoFlexbox.js`, un panel
que pinta tres cajas dentro de un `<View>` **sin `flexDirection`** para
comprobar que se apilan en columna, y se ha añadido a la pantalla de inicio
(`app/index.js`).

```jsx
<View style={{ gap: 8 }}>{/* column por defecto */}</View>

<View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
  <Text>Izquierda</Text>
  <Text>Derecha</Text>
</View>
```

**Comprobación:** `npm run build:web` compila sin errores y en `/` las tres
cajas del panel aparecen una debajo de otra.

### Paso 3.2 — Sin unidades de medida (`px`, `rem`, `em`)

En React Native **no se escribe ninguna unidad**:

```js
// ❌ No compila / se ignora en nativo
{ fontSize: '16px', padding: '1rem', margin: '8em' }

// ✅ Números puros
{ fontSize: 16, padding: 16, margin: 8 }
```

Esos números representan **píxeles independientes de densidad** (`dp` en
Android, `pt` en iOS): el sistema escala el valor según la pantalla, así que se
ven igual de proporcionados en un móvil pequeño y en una tableta. Solo se usan
cadenas en los **porcentajes** (`width: '100%'`, `height: '50%'`) y en valores
especiales como `'auto'`.

Para no repetir números mágicos, se centralizan en un archivo de tema.

Aplicado en este paso: se ha creado `src/theme/espaciado.js` con tres escalas
(`espaciado`, `radio` y `texto`) y `DemoFlexbox` las usa en lugar de literales.

```js
// src/theme/espaciado.js
export const espaciado = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radio = { sm: 10, md: 12, lg: 18, pill: 999 };
export const texto = { sm: 13, base: 14, md: 15, lg: 18, xl: 24 };
```

**Comprobación:** `npm run build:web` compila sin avisos; el aspecto del panel
y del resto de la app no cambia.

### Paso 3.3 — Sin herencia de estilos en cascada

En CSS web, si pones `color: red` en un `<div>`, todos los textos de dentro lo
heredan. **En React Native no ocurre**: los estilos se aplican solo al
componente que los recibe.

```jsx
<View style={{ color: 'red', fontSize: 22 }}>
  <Text>Se ve con el estilo por defecto, NO en rojo ni a 22</Text>
  <Text style={{ color: 'red', fontSize: 22 }}>Este sí</Text>
</View>
```

Consecuencias prácticas:

* Cada `<Text>` define su `fontSize`, `color`, `fontWeight`… que necesita.
  Los estilos compartidos se reutilizan con un objeto o un array de estilos
  (`style={[styles.texto, styles.negrita]}`) o con un componente propio.
* Las props del `Text` (`allowFontScaling`, `numberOfLines`…) no pasan a los
  hijos: en React Native no existe `<Text>` anidado que herede como en HTML.
* `color` no funciona en `<View>`: solo aplica a `<Text>` (y a bordes con
  `borderColor`).

Aplicado en este paso: el bloque «Sin herencia de estilos en cascada» de
`src/components/DemoFlexbox.js`. La caja padre lleva `color: rojo` y
`fontSize: 22`; el primer `<Text>` hijo, sin estilos tipográficos, se ve con el
estilo por defecto, y el segundo define los suyos.

**Comprobación:** `npm run build:web` compila sin errores y en `/` el primer
texto del bloque se ve oscuro y de tamaño normal pese al color rojo del padre.

### Paso 3.4 (OPTIONAL) — NativeWind: Tailwind CSS en React Native

NativeWind permite escribir clases de utilidad de Tailwind en las props
`className` de los componentes nativos:

```jsx
<View className="flex-1 items-center justify-center bg-white">
  <Text className="text-xl font-bold text-slate-900">Hola</Text>
</View>
```

Cómo se instalaría y configuraría (NO aplicado en este proyecto):

```bash
npx expo install nativewind tailwindcss react-native-reanimated \
  react-native-worklets react-native-safe-area-context
```

1. `tailwind.config.js` con `presets: [require('nativewind/preset')]` y
   `content: ['./app/**/*.{js,jsx}', './src/**/*.{js,jsx}']`.
2. `global.css` con `@tailwind base; @tailwind components; @tailwind utilities;`.
3. `babel.config.js` con el preset `nativewind/babel` (y el de worklets de
   Reanimated).
4. `metro.config.js` con `withNativeWind(config, { input: './global.css' })`.
5. `app.json`: `web.bundler: "metro"` (ya está en este proyecto) e importar
   `./global.css` en `app/_layout.js`.
6. Envolver la app o configurar `cssInterop` para los componentes de terceros.

**Por qué no se ha instalado en este clon:** el clon de `react-dam` ya tiene su
sistema de estilos con `StyleSheet.create()` y una paleta centralizada en
`src/theme/colores.js`, y el temario recomienda aprender primero la API nativa
de estilos. Añadir NativeWind cambiaría la configuración de Babel y Metro de
todo el proyecto (afectando a los temas 0, 1, 8 y 9) sin necesidad, y habría
que mantener dos enfoques de estilos a la vez. Queda documentado para un
proyecto nuevo que parta de Tailwind.

**Comprobación:** no hay cambios de código; `npm run build:web` sigue
funcionando igual con `StyleSheet`.

---

## Tema 4: Persistencia local (AsyncStorage, SecureStore y useContext)

### Paso 4.1 — AsyncStorage: el `localStorage` del móvil

En React Native **no existe `window.localStorage`**. El equivalente es
`@react-native-async-storage/async-storage`, un almacén clave-valor del
dispositivo:

```bash
npx expo install @react-native-async-storage/async-storage
```

| `localStorage` (web) | `AsyncStorage` (móvil) |
| :--- | :--- |
| Síncrono: `localStorage.getItem('k')` | Asíncrono: `await AsyncStorage.getItem('k')` |
| Devuelve `string \| null` | Devuelve `Promise<string \| null>` |
| `setItem`, `removeItem`, `clear` | `setItem`, `removeItem`, `clear` (todos Promise) |
| Solo strings | Solo strings: usa `JSON.stringify`/`JSON.parse` |

Detalles importantes:

* **Todo es asíncrono**: usa `async/await` (o `.then()`) y envuelve las
  llamadas en `try/catch`; el almacenamiento puede fallar (disco lleno, permisos).
* **Solo guarda strings**: un número se guarda con `String(valor)` y se
  recupera con `Number(valor)`; un objeto, con `JSON.stringify`/`JSON.parse`.
* **No cifra**: sirve para progreso, preferencias y apuntes; nunca para
  contraseñas ni tokens.
* Usa **claves con prefijo propio** (aquí `@react_native_dam/…`) para no chocar
  con otros datos.
* Funciona también en web (react-native-web usa IndexedDB/localStorage por
  debajo), así que `npm run build:web` sigue funcionando.

Aplicado en este paso: se ha instalado la librería y se ha creado
`src/storage/contadorStorage.js` con tres funciones (`leerContador`,
`guardarContador`, `borrarContador`), la clave `@react_native_dam/contador` y
`try/catch` en cada operación. El módulo se conecta al contador global en el
paso 4.5.

```js
import AsyncStorage from '@react-native-async-storage/async-storage';

await AsyncStorage.setItem('@react_native_dam/contador', String(3));
const valor = await AsyncStorage.getItem('@react_native_dam/contador'); // '3'
await AsyncStorage.removeItem('@react_native_dam/contador');
```

**Comprobación:** `npm ls @react-native-async-storage/async-storage` muestra la
versión instalada y `npm run build:web` sigue compilando.

### Paso 4.2 — Expo Secure Store: datos sensibles cifrados

`expo-secure-store` guarda pares clave-valor **cifrados por el sistema
operativo**: Keychain en iOS y Keystore en Android. Está pensado para secretos
pequeños (tokens JWT, refresh tokens, contraseñas, claves de API).

```bash
npx expo install expo-secure-store
```

```js
import * as SecureStore from 'expo-secure-store';

// Las claves solo admiten letras, números, '.', '-' y '_'
await SecureStore.setItemAsync('tema4_token_demo', 'eyJhbGciOiJIUzI1Ni...');
const token = await SecureStore.getItemAsync('tema4_token_demo');
await SecureStore.deleteItemAsync('tema4_token_demo');

// En web devuelve false
const disponible = await SecureStore.isAvailableAsync();
```

Limitaciones a tener en cuenta:

* **Solo Android, iOS y tvOS**: en web no existe, y `npm run build:web` de este
  proyecto es un objetivo real (tema 8), así que cualquier uso debería ir
  protegido con `Platform.OS !== 'web'`.
* Solo strings y valores pequeños (unos 2 KB recomendados): para objetos,
  `JSON.stringify`.
* En iOS el valor sobrevive a reinstalar la app con el mismo bundle ID; en
  Android se borra al desinstalar.
* Requiere un *development build* o Expo Go (que ya incluye el módulo); no
  basta con recargar el bundle en una app nativa propia.

**Por qué no se ha implementado en este clon:** la app no maneja ningún dato
sensible. Lo único que se persiste es el valor del contador global, que no es
un secreto y además debe funcionar en web, así que va en AsyncStorage (paso
4.5). Guardar el contador en SecureStore sería más lento, limitaría el tamaño y
rompería la versión web. El mismo patrón de lectura/escritura que se explica en
el paso 4.5 se aplicaría con `SecureStore.getItemAsync`/`setItemAsync` en una
app con login. Tampoco se ha instalado la dependencia para no añadir un módulo
nativo sin uso.

**Comprobación:** no hay cambios de código; el tema queda documentado y
`npm run build:web` sigue igual.

### Paso 4.3 — Comparativa: AsyncStorage vs Expo Secure Store

| Criterio | AsyncStorage | Expo Secure Store |
| :--- | :--- | :--- |
| Cifrado | ❌ Texto plano en el almacenamiento de la app | ✅ Cifrado por el SO (Keychain / Keystore) |
| Plataformas | Android, iOS y **web** | Solo Android, iOS y tvOS (**no web**) |
| Tipo de dato | Solo strings (JSON con `JSON.stringify`) | Solo strings, valores pequeños (~2 KB) |
| Velocidad | Muy rápido | Más lento (cifra y descifra en cada acceso) |
| Tamaño | Sin límite práctico para textos y JSON | Recomendado < 2 KB por valor |
| Persistencia al desinstalar | Se borra | iOS: sobrevive (mismo bundle ID); Android: se borra |
| Uso típico | Progreso, ajustes, apuntes, caché sencilla | Tokens de sesión, contraseñas, claves API |
| API | `getItem`/`setItem`/`removeItem` | `getItemAsync`/`setItemAsync`/`deleteItemAsync` |

**Regla práctica:** si el dato no debe aparecer en texto plano cuando alguien
accede al almacenamiento del dispositivo, va en **Secure Store**; el resto, en
**AsyncStorage**. Ambos son asíncronos y se usan con `async/await` y
`try/catch`.

Decisión en este clon: el contador global va en **AsyncStorage** porque no es
un secreto y la app también se publica en web (tema 8), donde Secure Store no
existe.

**Comprobación:** no hay cambios de código; la tabla resume el criterio que se
aplica en el paso 4.5.

### Paso 4.4 — Estado global con `useContext` (sin librerías externas)

Para compartir un dato entre pantallas alejadas del árbol no hace falta
Redux ni Zustand: `createContext` + un Provider + un hook personalizado
resuelven el caso.

1. **Crear el contexto** (`src/context/CountContext/CountContext.js`):
   `export const CountContext = createContext(null);`
2. **Montar el Provider** en la raíz (`app/_layout.js`) con el estado que se
   comparte: `<CountProvider>` guarda `{ count, setCount }` con `useState` y
   lo publica en `value`.
3. **Leerlo** con `useContext(CountContext)`.
4. **Encapsular el acceso en un hook** (`useCount`): menos imports repetidos y
   un error claro si un componente se usa fuera del Provider.

```js
// src/customhooks/useCount.js
import { useContext } from 'react';
import { CountContext } from '../context/CountContext/CountContext';

export default function useCount() {
  const contexto = useContext(CountContext);
  if (!contexto) {
    throw new Error('useCount debe usarse dentro de <CountProvider>');
  }
  return contexto;
}
```

Como el estado vive en memoria, cambiar `count` actualiza **todas** las
pantallas que lo leen a la vez (por eso `/contadorglobal/1` y
`/contadorglobal/2` muestran el mismo valor). La persistencia en disco es un
complemento en paralelo, no sustituye al estado de React.

Aplicado en este paso: se ha creado `src/customhooks/useCount.js`,
`CountContext` pasa a tener `null` como valor por defecto (para poder detectar
el uso fuera del Provider) y `ContadorGlobal` ya no importa `useContext` ni
`CountContext`: usa `useCount()`.

**Comprobación:** cambiar el valor en `/contadorglobal/1` y navegar a
`/contadorglobal/2` sigue mostrando el mismo número; `npm run build:web` pasa.

### Paso 4.5 — Patrón: leer al montar y guardar al cambiar

El patrón para persistir estado global es siempre el mismo:

1. **Al montar**, un `useEffect` lee la clave con
   `AsyncStorage.getItem` (con `Promise.all` si son varias) y, si hay valor,
   lo carga en el estado. Una bandera `cargado`/`cargando` evita guardar el
   valor inicial por error y evita parpadeos en la interfaz.
2. **Al cambiar**, primero se actualiza el estado de React (la UI responde al
   instante) y después se escribe en disco con `setItem`.
3. **Al reiniciar**, se pone el estado a su valor inicial y se borra la clave
   con `removeItem`.

Aplicado en este paso:

* `src/context/CountContext/CountProvider.js`: lee el contador al montar,
  guarda cada cambio en AsyncStorage (solo cuando `cargado` es `true`),
  expone `reiniciar` (estado a 0 + `borrarContador()`) y `cargando`, y
  memoiza el `value` con `useMemo`.
* `src/components/ContadorGlobal.js`: mientras `cargando` es `true` muestra
  «Cargando contador guardado…»; añade el botón **«Reiniciar y borrar
  guardado»**.

```js
// Resumen del Provider
useEffect(() => {                     // 1) leer al montar
  leerContador().then((guardado) => {
    if (guardado !== null) setCountState(guardado);
    setCargado(true);
  });
}, []);

useEffect(() => {                     // 2) guardar al cambiar
  if (!cargado) return;
  guardarContador(count);
}, [count, cargado]);

const reiniciar = useCallback(() => { // 3) reiniciar
  setCountState(0);
  borrarContador();
}, []);
```

El mismo patrón se aplica a una sesión cambiando `AsyncStorage` por
`SecureStore.getItemAsync` / `setItemAsync` (paso 4.2).

**Comprobación:** en `/contadorglobal/1` pulsa `+` varias veces, recarga la
página o cierra y reabre la app: el valor se conserva. Pulsa «Reiniciar y
borrar guardado» y recarga: vuelve a 0.

---

## Tema 5: TanStack Query (React Query)

### Paso 5.1 — El problema de pedir datos a mano

Antes de instalar nada conviene ver qué se hace hoy en
`src/components/RickYMortyList.js` (en `master`), donde la petición a la API se
gestiona con `useEffect` + `useState`:

```js
const [items, setItems] = useState([]);
const [page, setPage] = useState(1);
const [cargando, setCargando] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  let cancelado = false;
  async function cargar() {
    try {
      setCargando(true);
      setError(null);
      const respuesta = await fetch(urlPagina(page));
      if (!respuesta.ok) throw new Error(`La API respondió con ${respuesta.status}`);
      const json = await respuesta.json();
      if (!cancelado) setItems(json.results ?? []);
    } catch (fallo) {
      if (!cancelado) { setItems([]); setError(fallo.message); }
    } finally {
      if (!cancelado) setCargando(false);
    }
  }
  cargar();
  return () => { cancelado = true; };
}, [page]);
```

Este enfoque funciona, pero obliga a gestionar a mano:

* **Tres estados** por cada petición (`data`, `cargando`, `error`) y sus
  combinaciones.
* **Condiciones de carrera** si se cambia de página rápido (la petición vieja
  puede llegar después que la nueva; por eso la bandera `cancelado`).
* **Caché**: al ir a otra pantalla y volver se pierde todo y se vuelve a pedir.
* **Reintentos** y **refresco** al volver a la pantalla: hay que programarlos.
* **Peticiones duplicadas** si dos componentes piden lo mismo a la vez.

TanStack Query (React Query) resuelve ese trabajo con una caché compartida
por `queryKey`, reintentos automáticos y estados listos para pintar. No
sustituye a React: sigue siendo un hook, pero se encarga del **estado de
servidor**.

En este paso no se toca código: el `useEffect` de `RickYMortyList` es el punto
de partida que se sustituirá en los pasos 5.2 y 5.3.

**Comprobación:** abre `/rickymorty`, cambia de página y observa que sin caché
cada vuelta a la pantalla empieza con el indicador de carga.

### Paso 5.2 — `QueryClient` y `QueryClientProvider` en la raíz

```bash
npx expo install @tanstack/react-query
```

Igual que la app se envuelve con `CountProvider`, para usar TanStack Query hay
que envolver **todo el árbol** (la navegación incluida) con
`QueryClientProvider` y pasarle un `QueryClient`.

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Fuera del componente: se crea una sola vez para toda la vida de la app.
const clienteConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,                    // reintentos automáticos si falla la red
      staleTime: 60 * 1000,        // 1 minuto de datos "frescos" en caché
      refetchOnWindowFocus: false, // no recargar al volver a la pestaña (web)
    },
  },
});

<QueryClientProvider client={clienteConsultas}>
  <CountProvider>
    <Stack ... />
  </CountProvider>
</QueryClientProvider>
```

Puntos clave:

* **`new QueryClient(...)` nunca dentro del componente**: si se creara en cada
  render, la caché se reiniciaría constantemente y no serviría de nada.
* `QueryClientProvider` se monta en `app/_layout.js` para que las pantallas y
  el Stack compartan la misma caché.
* Los `defaultOptions` fijan valores para todas las consultas; cada `useQuery`
  puede sobrescribirlos.

Aplicado en este paso: instalada la librería y configurado
`app/_layout.js` con el `clienteConsultas` a nivel de módulo y el
`QueryClientProvider` envolviendo a `CountProvider` y al `Stack`.

**Comprobación:** `npm run build:web` y `npm ls @tanstack/react-query`
terminan sin errores.

### Paso 5.3 — `useQuery`: leer datos de una API

`useQuery` recibe un objeto con:

* **`queryKey`**: array que identifica la entrada en caché. Dos componentes con
  la misma clave comparten datos al instante; si cambia algún elemento de la
  clave (`['personajes', page]`), se considera otra consulta.
* **`queryFn`**: función que devuelve una Promesa (aquí `fetch` + `json()`).
  Debe lanzar error si la respuesta no es `ok` para que Query lo detecte.
* Opciones como `staleTime` (cuánto tiempo los datos se consideran frescos),
  `retry` o `enabled`.

Devuelve un objeto con todo lo necesario para pintar:

| Propiedad | Significado |
| :--- | :--- |
| `data` | Última respuesta correcta (o `undefined`). |
| `isPending` | Primera carga y aún no hay datos: pinta el *spinner*. |
| `isFetching` | Hay una descarga en curso, aunque ya haya datos en caché. |
| `isError` / `error` | La petición falló (tras los reintentos) y el motivo. |
| `refetch()` | Fuerza una nueva petición. |
| `dataUpdatedAt` | Momento en que se actualizaron los datos en caché. |

Aplicado en este paso: `src/components/RickYMortyList.js` ya no usa
`useEffect` ni los estados `items`/`cargando`/`error` (y desaparece la bandera
`cancelado`, porque Query descarta respuestas de consultas anteriores). Ahora:

```js
const { data, isPending, isFetching, isError, error, refetch } = useQuery({
  queryKey: ['personajes', page],
  queryFn: () => pedirPersonajes(page),
  staleTime: 5 * 60 * 1000,
});
```

* `pedirPersonajes(page)` lanza error si `respuesta.ok` es `false`.
* Mientras `isPending` se ve el `ActivityIndicator`; si `isFetching` y ya había
  datos se ve «Actualizando…».
* Si `isError`, se muestra el mensaje y el botón «Reintentar» llama a
  `refetch`.
* Los botones Anterior/Siguiente se deshabilitan mientras `isFetching` y el de
  Siguiente también en la última página (`data.info.pages`).
* La tarjeta muestra la página actual (`pagina: X / total`) y la hora de los
  datos en caché (`dataUpdatedAt`).

Al volver a una página ya visitada hace menos de 5 minutos, los datos salen
de la caché al instante y no se repite la petición a la API.

**Comprobación:** en `/rickymorty` cambiar de página y volver a una ya vista
muestra los personajes sin spinner; cortando la red aparece el mensaje de
error y «Reintentar» vuelve a pedir los datos.

### Paso 5.4 — `useMutation`: crear, modificar o borrar datos

Para operaciones de escritura (`POST`, `PUT`, `PATCH`, `DELETE`) se usa
`useMutation`:

```js
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const crearTema = useMutation({
  mutationFn: (nuevoTema) =>
    fetch('/api/temario', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoTema),
    }).then((r) => {
      if (!r.ok) throw new Error('No se pudo guardar');
      return r.json();
    }),
  onSuccess: () => {
    // Marca la caché como obsoleta: los useQuery activos se refrescan solos.
    queryClient.invalidateQueries({ queryKey: ['temario'] });
  },
  onMutate: async (nuevoTema) => {
    // Opción optimista: actualiza la caché antes de que responda el servidor.
    await queryClient.cancelQueries({ queryKey: ['temario'] });
  },
});

// En la interfaz: crearTema.mutate(datos) o await crearTema.mutateAsync(datos)
// Estados: crearTema.isPending, crearTema.isError, crearTema.isSuccess
```

* `mutate` no devuelve Promesa; `mutateAsync` sí y permite `try/catch`.
* Lo habitual al terminar con éxito es llamar a
  `queryClient.invalidateQueries({ queryKey: [...] })` para que las listas se
  vuelvan a pedir.
* La actualización optimista (`onMutate` + `onError` para revertir) hace que
  la interfaz responda antes que el servidor.

**Por qué no se ha implementado en este clon:** la única API que usa la app es
la de Rick y Morty (`rickandmortyapi.com`), que es pública y **de solo
lectura**: no acepta `POST`, `PUT` ni `DELETE` sin autenticación y no hay
ningún recurso propio que crear. El contador global se persiste en el
dispositivo con AsyncStorage (tema 4), no en un servidor. Por eso aquí solo se
usa `useQuery`; `useMutation` quedaría para una API con escritura (por ejemplo
un backend propio de apuntes), con el patrón de arriba.

**Comprobación:** no hay cambios de código; `npm run build:web` sigue igual y
en `/rickymorty` las consultas funcionan con `useQuery`.

### Paso 5.5 — Cuándo usar cada herramienta

| Herramienta | Qué guarda | ¿Sobrevive al cierre? | ¿Compartida entre pantallas? | Ejemplo en este clon |
| :--- | :--- | :--- | :--- | :--- |
| `useState` | Estado local de un componente. | ❌ | ❌ | Valor de `Contador` o página actual de `RickYMortyList`. |
| `useContext` | Estado de interfaz/global en memoria. | ❌ | ✅ | Contador global (`CountProvider` + `useCount`). |
| `AsyncStorage` | Datos locales persistidos (clave-valor, sin cifrar). | ✅ | ✅ (al leerlos) | Contador global guardado entre sesiones (tema 4). |
| `SecureStore` | Secretos cifrados por el SO. | ✅ | ✅ (al leerlos) | No usado: la app no maneja secretos (tema 4). |
| TanStack Query | **Estado de servidor**: datos que viven en una API. | ✅ en caché mientras la app vive (no tras cerrarla) | ✅ por `queryKey` | Lista de Rick y Morty (`['personajes', page]`). |

Reglas para elegirlo:

* ¿El dato lo manda un servidor y puede cambiar sin que el usuario haga nada?
  → **TanStack Query** (caché, reintentos, refresco, estados de carga).
* ¿Es una preferencia o progreso que debe seguir ahí al reabrir la app?
  → **AsyncStorage** (y si es un secreto, **SecureStore**).
* ¿Es estado de la interfaz que solo importa mientras la app está abierta?
  → **`useState`** en el componente o **`useContext`** si lo necesitan varias
  pantallas.
* El estado global de React y la caché de Query son compatibles: el
  `CountProvider` sigue en `app/_layout.js` junto al `QueryClientProvider`.

Resumen de la rama `tema-5`: instalado `@tanstack/react-query`, creado el
`QueryClient` con `retry: 1`, `staleTime: 60 s` y
`refetchOnWindowFocus: false`, envuelto todo con `QueryClientProvider` y
migrado `RickYMortyList` de `useEffect` a `useQuery`; `useMutation` queda
documentado para cuando exista una API con escritura.

**Comprobación:** `npm run build:web` termina sin errores; en `/rickymorty` la
lista carga con caché y `npm ls @tanstack/react-query` muestra la versión.

---

## Tema 6: Área segura, teclado y ciclo de vida

### Paso 6.1 — `SafeAreaView` (área segura)

Los móviles tienen **muesca/notch/Dynamic Island** arriba y **barra de gestos**
abajo, y Android 15+ dibuja las apps *edge-to-edge* (a pantalla completa detrás
de las barras del sistema). Sin protección, la cabecera quedaría tapada por el
reloj o la batería y el pie por la barra de gestos.

* `SafeAreaProvider` se monta **una sola vez** en `app/_layout.js`; mide el
  área segura real del dispositivo y la reparte por contexto.
* `SafeAreaView` se importa de **`react-native-safe-area-context`**, no de
  `react-native` (la versión del core está obsoleta y no contempla el
  edge-to-edge de Android).
* `edges={['top', 'bottom']}` elige qué bordes se rellenan automáticamente.
* `initialWindowMetrics` en el Provider da valores aproximados en el primer
  render para evitar un parpadeo antes de la medición asíncrona.

```jsx
// app/_layout.js
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';

<SafeAreaProvider initialMetrics={initialWindowMetrics}>
  {/* navegación */}
</SafeAreaProvider>

// src/layouts/MainLayout.js
import { SafeAreaView } from 'react-native-safe-area-context';

const BORDES_SEGUROS = ['top', 'bottom'];
<SafeAreaView style={styles.contenedor} edges={BORDES_SEGUROS}>…</SafeAreaView>
```

Aplicado en este paso: `app/_layout.js` pasa `initialMetrics={initialWindowMetrics}`
al `SafeAreaProvider` y `src/layouts/MainLayout.js` extrae los bordes a la
constante `BORDES_SEGUROS` y recuerda en comentarios el import correcto. Como
todas las pantallas usan `MainLayout`, todas heredan el área segura.

**Comprobación:** en un móvil con notch o en el emulador, la cabecera («MyApp»)
queda por debajo de la barra de estado y el pie por encima de la barra de
gestos; en web no hay ningún cambio visible.

### Paso 6.2 — `useSafeAreaInsets`: los márgenes en números

`SafeAreaView` aplica relleno automático, pero a veces el diseño necesita el
número exacto (un botón flotante, una cabecera propia, un modal…). Para eso
está el hook `useSafeAreaInsets()`:

```js
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const insets = useSafeAreaInsets(); // { top, right, bottom, left } en dp/pt
```

* Devuelve los cuatro márgenes ya medidos por el `SafeAreaProvider` raíz.
* En web los cuatro valen `0`; en un móvil con notch, `top` suele ser ~44-59 y
  `bottom` reserva la barra de gestos.
* Solo funciona dentro de un `SafeAreaProvider`.

Aplicado en este paso: se ha creado `src/components/InfoAreaSegura.js`, que
lee `useSafeAreaInsets()` y pinta una tabla con los cuatro valores del
dispositivo actual, y se ha añadido a la pantalla de inicio (`app/index.js`).

**Comprobación:** en web el panel muestra `0 px` en los cuatro lados; en el
emulador o en un móvil con notch, `top` es mayor que 0 y `bottom` también si el
sistema usa barra de gestos.

### Paso 6.3 — `KeyboardAvoidingView` y `Platform`

Al pulsar un `TextInput`, el teclado virtual ocupa la mitad inferior de la
pantalla y tapa los campos y botones que estén debajo.

```jsx
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ScrollView,
} from 'react-native';

<KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
  <ScrollView keyboardShouldPersistTaps="handled">
    <TextInput returnKeyType="done" onSubmitEditing={() => Keyboard.dismiss()} />
  </ScrollView>
</KeyboardAvoidingView>
```

* **`behavior="padding"`** añade un relleno inferior igual a la altura del
  teclado. En Expo las apps Android son *edge-to-edge*, por eso el temario
  recomienda `padding` en **ambas** plataformas (el clásico `height` en Android
  queda descartado).
* **`keyboardVerticalOffset`**: si hay una cabecera nativa visible encima, hay
  que sumar su altura (`useHeaderHeight()`); si la cabecera propia va dentro
  del `KeyboardAvoidingView` (es el caso aquí, con `MainLayout`), el offset es
  0.
* **`Keyboard.dismiss()`** cierra el teclado a mano (botón «Cerrar teclado» y
  con la tecla Intro/Done del teclado).
* **`keyboardShouldPersistTaps="handled"`** en el `ScrollView` permite pulsar
  un botón con el teclado abierto sin que el primer toque se limite a cerrarlo.
* **`keyboardDismissMode`** (`Platform.select`): arrastrar para cerrar es
  `'interactive'` en iOS y `'on-drag'` en el resto.
* **`Platform.OS`** (`'ios' | 'android' | 'web'`) y **`Platform.select({ ios: …,
  android: …, default: … })`** adaptan estilos o comportamientos concretos
  (sombras en iOS, `elevation` en Android, etc.).

Aplicado en este paso:

* `app/index.js`: todo el contenido se envuelve en `KeyboardAvoidingView` con
  `behavior="padding"`; se muestran `Platform.OS`, un campo «Apunte rápido»
  con `returnKeyType="done"` y `onSubmitEditing={() => Keyboard.dismiss()}`,
  un botón «Cerrar teclado» y estilos por plataforma
  (`ESTILOS_PLATAFORMA = Platform.select({...})`).
* `src/layouts/MainLayout.js`: el `ScrollView` del cuerpo recibe
  `keyboardShouldPersistTaps="handled"` y
  `keyboardDismissMode={Platform.select({ ios: 'interactive', default: 'on-drag' })}`.

**Comprobación:** en el móvil, al tocar el campo el contenido sube y se ve
completo; el botón «Cerrar teclado» y la tecla Done lo ocultan; en web la etiqueta
muestra «Plataforma actual: web».

### Paso 6.4 — Ciclo de vida con `AppState`

En el móvil, cambiar de aplicación **no cierra la app**: la congela en segundo
plano. Para guardar borradores, pausar audio o refrescar datos al volver se usa
`AppState`:

```js
import { useEffect } from 'react';
import { AppState } from 'react-native';

useEffect(() => {
  const suscripcion = AppState.addEventListener('change', (estado) => {
    if (estado === 'active') {
      console.log('El usuario volvió a la app');
    }
  });

  return () => suscripcion.remove(); // limpiar el listener al desmontar
}, []);
```

* `AppState.currentState` es el estado actual: `'active'` (primer plano),
  `'background'` (segundo plano) o `'inactive'` (transición, p. ej. al abrir
  el centro de control en iOS).
* `addEventListener('change', callback)` devuelve una **suscripción**;
  hay que llamar a `suscripcion.remove()` en el `return` del `useEffect` para
  no dejar listeners colgando ni provocar fugas de memoria.
* Al volver a `'active'` es el momento típico para `refetch()` de Query,
  `invalidateQueries` o releer AsyncStorage.

Aplicado en este paso:

* `src/customhooks/useAppState.js`: hook que encapsula la suscripción a
  `AppState` y devuelve el estado actual limpio de listeners.
* `app/index.js`: muestra «AppState: active» junto a la plataforma.
* `src/components/RickYMortyList.js`: cuando la app pasa a `'active'` (y antes
  no lo estaba, usando una ref con el estado anterior) incrementa `recarga`,
  que forma parte de las dependencias del `useEffect` de carga, de modo que
  se vuelve a pedir la página actual al regresar a la app. Se muestra
  «AppState: … · recargas al volver: N».

**Comprobación:** en el móvil, abre la app en `/rickymorty` (recargas: 0),
cambia a otra aplicación y vuelve: `AppState` pasa por `background`/`inactive`
y al volver a `active` el contador «recargas al volver» sube a 1 y la lista se
vuelve a pedir. En web el estado se queda en `active`.

---

## Tema 7: Compilar la app y obtener el APK (build local)

### Paso 7.1 — Por qué compilar: Expo Go no es tu app final

Hasta ahora la app se ha probado dentro de **Expo Go**: una app genérica de
Expo, descargada de la tienda, que lleva un conjunto fijo de módulos nativos y
ejecuta el JavaScript del proyecto al escanear un QR. Es cómoda para
desarrollar con Fast Refresh, pero:

* Tiene **su propio icono y nombre**, no los de esta app.
* No genera un **instalador propio**: quien reciba la app tendría que instalar
  Expo Go y escanear un QR con el ordenador encendido.
* Solo incluye los módulos nativos preinstalados en Expo Go; si añades una
  librería nativa que no esté (o cambias su configuración), hay que compilar.

Para tener **tu propia app** (icono, nombre, identificador y todos los módulos
que uses) hay que compilar un binario:

| Plataforma | Qué se obtiene | Requisitos |
| :--- | :--- | :--- |
| Android | Un archivo **`.apk`** instalable directamente (o `.aab` para Google Play) | Windows, macOS o Linux con Android Studio/SDK y JDK |
| iOS | Un `.ipa` (solo con Mac + Xcode; para el móvil, TestFlight o App Store) | Mac con Xcode (o EAS en la nube) |

En este tema se compila en local un **APK para Android** que se copia al móvil
e instala sin pasar por Google Play ni necesitar cuenta de desarrollador.

**Comprobación:** en el móvil, la app instalada aparece en el cajón de
aplicaciones con el icono y nombre propios y se abre sin Expo Go ni ordenador.

### Paso 7.2 — Preparar el entorno local: Android Studio, SDK y JDK

Para compilar Android en el ordenador:

1. Instala **Android Studio** desde <https://developer.android.com/studio>. En
   su asistente deja marcados **Android SDK**, **Android SDK Platform-Tools**
   y **Android SDK Build-Tools** (el emulador solo si quieres probar sin
   teléfono).
2. Comprueba las variables de entorno:
   * `ANDROID_HOME` apunta a la carpeta del SDK (por ejemplo
     `%LOCALAPPDATA%\Android\Sdk` en Windows, `~/Library/Android/sdk` en macOS
     o `~/Android/Sdk` en Linux).
   * `JAVA_HOME` apunta al JDK que trae Android Studio (en Windows suele estar
     en `C:\Program Files\Android\Android Studio\jbr`).
   * Añade a `PATH` las carpetas `platform-tools` (contiene `adb`) y
     `emulator`.
3. Verifica:

```bash
adb version          # debe mostrar Android Debug Bridge version ...
java -version        # JDK 17 o superior
npx expo-doctor      # revisa la configuración del proyecto
```

En el móvil Android:

* Para **instalar por USB con `adb`**: activa *Opciones de desarrollador* (toca
  7 veces en *Número de compilación* dentro de *Información del teléfono*) y
  activa *Depuración USB*. Al conectarlo, acepta el aviso de huella RSA.
* Para **copiar el APK a mano** (modo transferencia de archivos) y abrirlo
  desde el gestor de archivos no hace falta depuración USB.

**Comprobación:** `adb devices` lista el móvil como `device` cuando está
conectado con depuración USB activada.

### Paso 7.3 — Configurar `app.json` y generar las carpetas nativas

Antes de compilar hay que revisar `app.json`:

| Campo | En este proyecto | Para qué |
| :--- | :--- | :--- |
| `expo.name` / `expo.slug` | `react-native-dam` | Nombre visible y nombre corto del proyecto. |
| `expo.version` | `1.0.0` | Versión visible de la app. |
| `expo.icon` / `android.adaptiveIcon` | `./assets/icon.png` y sus capas | Icono de la app (y del icono adaptativo de Android). |
| `expo.scheme` | `reactnativedam` | Esquema de enlaces profundos (`reactnativedam://…`). |
| **`android.package`** | `com.jborregovedruna.reactnativedam` | **Identificador único** de la app en Android (y de la tienda). |
| `android.versionCode` | `1` | Número de versión interno para Google Play. |
| **`ios.bundleIdentifier`** | `com.jborregovedruna.reactnativedam` | Identificador único en iOS. |
| `expo.plugins` | `expo-router`, `expo-status-bar` | Autolinking y configuración nativa de los módulos. |

El `package` debe ser único (formato `com.empresa.nombre`, sin mayúsculas ni
guiones) y no se puede cambiar sin desinstalar antes la app del móvil.

**Generar el proyecto nativo (Continuous Native Generation):**

```bash
npx expo prebuild --platform android   # o: npm run prebuild:android
```

`prebuild` crea la carpeta `android/` con un proyecto Android real de Gradle
generado a partir de `app.json` y `package.json` (no es código fuente que se
mantenga a mano). Por eso:

* `android/` y `ios/` están ya en `.gitignore`: se regeneran cuando haga falta.
* Si cambias `app.json` o añades un módulo nativo, se regeneran con
  `npx expo prebuild --platform android --clean`.
* `npx expo run:android` también ejecuta `prebuild` automáticamente si
  `android/` no existe.

Aplicado en este paso: `app.json` añade `android.package`,
`android.versionCode` e `ios.bundleIdentifier`; `package.json` añade el script
`prebuild:android`. No se ha ejecutado `prebuild` en el repositorio (la carpeta
`android/` es generada y está ignorada).

**Comprobación:** `npx expo config --type public` muestra el `package`,
`bundleIdentifier` y la versión; tras `npm run prebuild:android` aparece
`android/` y `git status` sigue limpio.

### Paso 7.4 — Compilar el APK en local con Expo CLI o Gradle

Hay dos caminos principales:

**A) Variante debug con Expo CLI** (desarrollo: instala y abre Metro):

```bash
npx expo run:android --device    # o: npm run android:device
```

Genera `android/` si no existe, compila la variante **debug**, la instala en el
dispositivo conectado por USB y arranca Metro. El APK queda en
`android/app/build/outputs/apk/debug/app-debug.apk`, pero **necesita Metro**
para cargar el JavaScript: no sirve para regalar la app a otra persona.

**B) APK autónomo en release con Gradle** (para instalar en cualquier móvil):

```bash
npx expo prebuild --platform android --clean
cd android
# Windows:
gradlew.bat assembleRelease
# macOS / Linux:
./gradlew assembleRelease
cd ..
```

El resultado es `android/app/build/outputs/apk/release/app-release.apk`. En
release el bundle de JavaScript y los recursos van **dentro del APK**, así que
funciona sin ordenador ni Metro.

* `npx expo run:android --variant release` también compila release y lo instala.
* La firma por defecto de release es la *debug keystore* (válida para probar en
  tus dispositivos); para publicar en tiendas hay que firmar con una clave
  propia (lo gestiona EAS, punto 7.6 OPTIONAL).
* En Windows, si `gradlew.bat` falla por memoria, crea
  `android/gradle.properties` con `org.gradle.jvmargs=-Xmx4g` (ya viene con un
  valor razonable en el generado).
* Alternativa oficial en la nube/local con WSL: `eas build --platform android
  --profile preview --local` (ver punto 7.6).

Aplicado en este paso: `package.json` añade los scripts `android:device`
(`expo run:android --device`) y `apk:release` (`cd android && gradlew
assembleRelease`). No se ha ejecutado la compilación aquí porque requiere
Android SDK instalado y un dispositivo o emulador.

**Comprobación:** tras el build existe
`android/app/build/outputs/apk/release/app-release.apk` (tamaño de decenas de
MB) y `adb install` o el gestor de archivos lo acepta en el móvil.

### Paso 7.5 — Pasar el APK al móvil e instalarlo

**Opción 1 — por USB con el gestor de archivos:**

1. Conecta el móvil por USB y elige **Transferencia de archivos**.
2. Copia `android/app/build/outputs/apk/release/app-release.apk` a la carpeta
   `Descargas` (o `Download`) del teléfono.
3. Ábrelo desde la app **Archivos/Files** del móvil. Android pedirá permitir
   *Instalar apps desconocidas* para esa app (Archivos): acepta. Si **Play
   Protect** avisa de que la app no es reconocida, elige *Instalar de todas
   formas*.
4. Pulsa *Instalar* y luego *Abrir*.

**Opción 2 — por terminal con `adb`** (depuración USB activada):

```bash
adb devices
# List of devices attached
# XXXXXXXX	device

adb install -r android/app/build/outputs/apk/release/app-release.apk
```

* `-r` reinstala conservando los datos: sirve para **actualizar** una
  instalación anterior del mismo `android.package`.
* Si cambia la **firma** (keystore) de la app, Android rechaza la
  actualización: hay que desinstalar primero
  (`adb uninstall com.jborregovedruna.reactnativedam`).
* Error `INSTALL_FAILED_UPDATE_INCOMPATIBLE`: mismo caso, desinstala o usa
  `adb uninstall` previo.
* Una vez instalada, la app se abre desde el cajón de aplicaciones con el
  icono, nombre y splash propios y **no necesita Expo Go ni el ordenador**.

**Comprobación:** en el móvil aparece la app instalada como una más; ábrela,
navega por `/contador`, `/rickymorty` (necesita internet para la API) y
`/contadorglobal/1`. En *Ajustes → Aplicaciones → react-native-dam* se ve el
`package` `com.jborregovedruna.reactnativedam`.

### Paso 7.6 (OPTIONAL) — Publicar en tiendas y actualizaciones OTA con EAS

Publicar en Google Play o App Store es opcional: para probar el APK en tus
dispositivos basta el paso 7.5. Si quieres distribuir la app al público, EAS
(Expo Application Services) compila en la nube de Expo —sin necesidad de Mac
para iOS— y gestiona las credenciales de firma.

```bash
npx eas-cli@latest login              # cuenta gratuita de Expo
npx eas-cli@latest build:configure    # crea/actualiza eas.json
```

Perfiles de `eas.json` incluidos en este repositorio:

| Perfil | Qué genera | Uso |
| :--- | :--- | :--- |
| `development` | Development Client (`developmentClient: true`, `distribution: "internal"`). | Desarrollo con módulos nativos propios. |
| `preview` | APK instalable (`android.buildType: "apk"`, distribución interna). | Compartir con testers por enlace/QR. |
| `production` | App Bundle `.aab` (Android) y `.ipa` (iOS), con `autoIncrement`. | Publicar en Google Play / App Store. |

```bash
# Compilar en la nube (o --local para hacerlo en tu máquina)
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform all --profile production

# Enviar a las tiendas
npx eas-cli@latest submit --platform android --profile production
npx eas-cli@latest submit --platform ios --profile production

# Actualizaciones OTA de JavaScript y assets (sin reinstalar ni pasar tienda)
npx eas-cli@latest update --branch production --message "Corrección de apuntes"
```

* `eas submit` a Google Play necesita una cuenta de Google Play Console y el
  `.aab`; a App Store Connect, una cuenta de Apple Developer.
* **EAS Update** cambia solo el JavaScript y los recursos: mientras no se añada
  o cambie código nativo, la actualización llega sin reinstalar. Requiere
  `expo-updates` (no instalado aquí).
* `eas build --platform android --profile preview --local` requiere
  `eas-cli` y el SDK/NDK; está soportado oficialmente en Linux y macOS (en
  Windows, mediante WSL).

**Por qué no se ha ejecutado en este proyecto:** requiere una cuenta de Expo
(`eas login`), credenciales de Google Play/Apple Developer para publicar y
subir los binarios a los servicios de Expo. El archivo `eas.json` queda
preparado para cuando se quiera dar el salto a las tiendas; el flujo local del
tema (pasos 7.1 a 7.5) ya permite instalar el APK en cualquier móvil Android.

**Comprobación:** `eas.json` es JSON válido y `npx eas-cli@latest build:configure`
no necesita cambios; tras `eas build` aparecen los enlaces de descarga del APK
(`preview`) o del `.aab`/`.ipa` (`production`).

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

---

## Tema 9: Componentes extra, animaciones y gestos

### Paso 9.1 — `<Button>`: el botón prefabricado

React Native trae un botón listo para usar que se dibuja con el estilo nativo
de cada plataforma:

```jsx
import { Button } from 'react-native';

<Button title="Aceptar" color={colores.acento} onPress={aceptar} disabled={false} />
```

* Solo acepta **`title`**, **`onPress`**, **`color`** y **`disabled`**: no
  admite `style`, ni iconos, ni bordes redondeados propios.
* Por eso, para cualquier diseño personalizado se usa **`<Pressable>`** (como
  el componente `Boton` de este proyecto); `<Button>` sirve para prototipos
  rápidos o para el botón «Aceptar» de un `Alert`/`Modal`.

Aplicado en este paso: se ha creado `src/components/DemoNativos.js`, un panel
de ejemplos para el Tema 9 que se muestra en la pantalla de inicio
(`app/index.js`). Su primer bloque usa `<Button title="Aceptar">` y cuenta las
pulsaciones.

**Comprobación:** `npm run build:web` compila y en `/` el botón «Aceptar» del
panel suma 1 al contador «Pulsaciones» cada vez que se pulsa.

### Paso 9.2 — `<Switch>`: interruptor booleano

Equivale a `<input type="checkbox">` en la web, pero se dibuja como el
interruptor de los ajustes del sistema. Es un **componente controlado**:
recibe `value` (booleano) y `onValueChange` (recibe el nuevo booleano).

```jsx
import { Switch } from 'react-native';

<Switch
  value={modoRepaso}
  onValueChange={setModoRepaso}
  trackColor={{ false: colores.borde, true: colores.acentoSuave }}
  thumbColor={modoRepaso ? colores.acento : colores.superficie}
  disabled={false}
/>
```

Aplicado en este paso: el panel `DemoNativos` añade el interruptor «Modo
repaso»; al activarlo aparece el texto de repaso del temario.

**Comprobación:** en `/`, tocar el interruptor cambia el texto
«Modo repaso: activado/desactivado» y muestra u oculta la nota.

### Paso 9.3 — `<ImageBackground>`: imagen de fondo

Equivale a `background-image` de CSS: la imagen ocupa todo el contenedor y el
contenido se escribe como **hijos**.

```jsx
import { ImageBackground } from 'react-native';

<ImageBackground
  source={require('../../assets/icon.png')}
  style={{ width: '100%', height: 140, borderRadius: 14, overflow: 'hidden' }}
  imageStyle={{ borderRadius: 14 }}
  resizeMode="cover"
>
  <View style={{ flex: 1, justifyContent: 'flex-end', padding: 14, backgroundColor: 'rgba(15,23,42,0.55)' }}>
    <Text style={{ color: '#fff', fontWeight: '700' }}>Apuntes de React Native</Text>
  </View>
</ImageBackground>
```

* La imagen necesita **tamaño** (`height`/`width` o `flex: 1`), si no, no se ve.
* `imageStyle` aplica estilos solo a la imagen (bordes redondeados, opacidad…);
  `style` es para el contenedor.
* `source={require('…')}` para imágenes locales del proyecto o
  `source={{ uri: 'https://…' }}` para remotas.
* Para superponer texto legible suele ponerse una capa semitransparente
  encima (la `View` del ejemplo).

Aplicado en este paso: `DemoNativos` añade una tarjeta con
`<ImageBackground source={require('../../assets/icon.png')}>` y un texto
superpuesto sobre una capa oscura.

**Comprobación:** en `/` la tarjeta «Apuntes de React Native» muestra el icono
de la app de fondo con los textos encima.

### Paso 9.4 — `<ActivityIndicator>`: rueda de carga

El *spinner* nativo. Se muestra **condicionalmente** con un estado (mientras
dura una petición, una comprobación, etc.):

```jsx
import { ActivityIndicator } from 'react-native';

{comprobando ? (
  <ActivityIndicator animating={comprobando} size="large" color={colores.acento} />
) : null}
```

* `size`: `'small'` (por defecto) o `'large'`.
* `color`: color de la rueda.
* `animating`: con `false` se congela (por defecto `true`).
* Ya se usaba en `RickYMortyList` mientras carga la API; en web y en móvil se
  ve igual.

Aplicado en este paso: `DemoNativos` añade el botón «Simular carga de 1,4 s»:
al pulsarlo se activa `comprobando`, se muestra el `ActivityIndicator` con
texto «Comprobando conexión…» y un temporizador (limpiado en el `return` del
`useEffect`) lo apaga a los 1,4 segundos.

**Comprobación:** en `/`, pulsar «Simular carga de 1,4 s» muestra la rueda
girando durante algo más de un segundo y después vuelve a «Sin carga en
curso».

### Paso 9.5 — `<StatusBar>`: la barra del sistema

Controla la barra superior del teléfono (hora, batería, cobertura). En
proyectos Expo se usa el componente de `expo-status-bar` (ya instalado):

```jsx
import { StatusBar } from 'expo-status-bar';

<StatusBar hidden={ocultarBarra} style="dark" backgroundColor={colores.fondo} />
```

* `style`: `'dark'` (iconos oscuros para fondos claros) o `'light'`
  (iconos blancos para fondos oscuros). Antes se llamaba `barStyle`.
* `backgroundColor`: **solo Android**; en Android 15+ con edge-to-edge puede
  ignorarse (el fondo lo pone la app).
* `hidden`: oculta la barra por completo.
* En este proyecto hay un `<StatusBar style="dark" />` global en
  `app/_layout.js`; el de una pantalla lo sobrescribe mientras está montada.
* En web no tiene efecto (la barra es del navegador).

Aplicado en este paso: `DemoNativos` monta su `<StatusBar>` y añade un
`<Switch>` «Ocultar barra de estado» que muestra u oculta la barra del sistema.

**Comprobación:** en el móvil o emulador, activar «Ocultar barra de estado»
hace desaparecer la barra superior; desactivarlo la recupera.

### Paso 9.6 — `<Modal>`: ventana superpuesta

El diálogo de la app: se dibuja **por encima de todo** el contenido.

```jsx
import { Modal } from 'react-native';

<Modal
  visible={modalVisible}
  animationType="slide"          // 'slide' | 'fade' | 'none'
  transparent                    // fondo transparente (para overlay propio)
  onRequestClose={() => setModalVisible(false)} // botón físico atrás de Android
>
  <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center' }}>
    <Text>Contenido del modal</Text>
    <Button title="Cerrar" onPress={() => setModalVisible(false)} />
  </View>
</Modal>
```

* **`visible`** va atado a un estado: el Modal **no se cierra solo**, hay que
  ponerlo a `false` desde un botón.
* **`onRequestClose`** es obligatorio en Android para que el botón físico
  «atrás» cierre el modal en lugar de salir de la pantalla.
* `transparent` deja ver la pantalla de debajo; con `animationType` se elige
  cómo aparece. `presentationStyle` permite pantalla completa en iOS.
* En React Native no existe `<dialog>`; su equivalente es `<Modal>`.

Aplicado en este paso: `DemoNativos` añade el botón «Abrir modal», un `<Modal
transparent animationType="slide">` con tarjeta centrada y botones **Aceptar**
y **Cerrar** (`<Button>`) que lo cierran, más `onRequestClose` para Android.

**Comprobación:** en `/`, pulsar «Abrir modal» muestra la tarjeta superpuesta;
«Aceptar» o «Cerrar» la ocultan; en Android el botón «atrás» también la cierra.

### Paso 9.7 — `<RefreshControl>`: deslizar hacia abajo para actualizar

Es el gesto de «tirar para recargar» de las apps nativas. En React Native
**no se usa un componente suelto**: se pasa como prop `refreshControl` del
`ScrollView` (o `FlatList`):

```jsx
import { RefreshControl, ScrollView } from 'react-native';

<ScrollView
  refreshControl={
    <RefreshControl
      refreshing={refrescando}      // booleano: muestra/oculta la rueda
      onRefresh={onRefrescar}       // se llama al soltar tras tirar hacia abajo
      colors={[colores.acento]}     // color de la rueda (Android)
      tintColor={colores.acento}    // color de la rueda (iOS)
    />
  }
>
  …
</ScrollView>
```

* **`refreshing`** es controlado por la app: al dispararse `onRefresh` hay que
  ponerlo en `true` y pasarlo a `false` cuando acabe la recarga (si no, la
  rueda se queda girando).
* En **web** el gesto no existe; el patrón habitual es ofrecer un botón
  equivalente que llame a la misma función.
* Como el `ScrollView` principal está en `MainLayout`, el `RefreshControl` se
  añade allí y cada pantalla lo activa pasando `refrescando` y `onRefrescar`.

Aplicado en este paso:

* `src/layouts/MainLayout.js`: nuevas props `refrescando` (por defecto `false`)
  y `onRefrescar`. El `ScrollView` del cuerpo monta el `<RefreshControl>` solo
  si llega `onRefrescar`; las pantallas que no lo pasan se comportan igual.
* `app/index.js`: estado `refrescando` y `ultimaActualizacion`, `onRefrescar`
  simula una recarga de 1,2 s con `setTimeout` (limpiado al desmontar con
  `clearTimeout`), y en `Platform.OS === 'web'` se muestra un botón
  «Actualizar» que ejecuta la misma acción.

**Comprobación:** en el móvil, en `/`, tirar hacia abajo muestra la rueda de
color de acento durante 1,2 s y luego aparece «Última actualización: …». En web
el botón «Actualizar» hace lo mismo.

### Paso 9.8 — Animaciones con `react-native-reanimated`

Reanimated ejecuta las animaciones en el **hilo nativo** (no en el de
JavaScript), así siguen fluidas a 60/120 FPS aunque el JS esté ocupado. Se
instala junto a `react-native-worklets` (el motor de funciones que cruzan al
hilo nativo):

```bash
npx expo install react-native-reanimated react-native-worklets
```

Conceptos:

* **`useSharedValue(valorInicial)`** crea un valor compartido que la UI puede
  leer sin re-renderizar el componente (`valor.value`).
* **`useAnimatedStyle(() => ({ … }))`** define un estilo que se recalcula en el
  hilo nativo cuando cambian los shared values que lee.
* **`withTiming(valor, { duration })`**, **`withSpring(valor, { damping, stiffness })`**
  y **`withSequence(a, b)`** describen animaciones. Se asignan a `.value`.
* Se anima usando **`Animated.Text` / `Animated.View`** (importados de
  `react-native-reanimated`), no `<Text>`/`<View>` normales.
* En Expo moderno `babel-preset-expo` ya configura el plugin de worklets; no
  hace falta `babel.config.js` propio.

```jsx
import Animated, {
  useSharedValue, useAnimatedStyle, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';

const escala = useSharedValue(1);
const estilo = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));

useEffect(() => {
  escala.value = withSequence(
    withTiming(1.25, { duration: 120 }),
    withSpring(1, { damping: 10, stiffness: 180 }),
  );
}, [count]);

<Animated.Text style={[styles.valor, estilo]}>Valor: {count}</Animated.Text>
```

Aplicado en este paso: instaladas `react-native-reanimated` y
`react-native-worklets` y animado el número de `src/components/Contador.js`
(usado en `/contador` y `/contadorcustom`): en cada cambio de valor el número
hace un rebote (escala 1,25 y sube 8 px con `withTiming` y vuelve con
`withSpring`); se salta el montaje inicial con una ref.

**Comprobación:** en `/contador`, pulsar `+` o `-` hace rebotar el número;
`npm run build:web` compila con Reanimated (el número también anima en web).

### Paso 9.9 — Gestos con `react-native-gesture-handler` + Reanimated

Para gestos complejos (arrastrar, deslizar, pinchar, pulsar dos dedos…) se usa
`react-native-gesture-handler`, que reconoce el gesto en el hilo nativo y avisa
a Reanimated sin bloquear el JavaScript:

```bash
npx expo install react-native-gesture-handler
```

1. **`<GestureHandlerRootView style={{ flex: 1 }}>`** envuelve toda la app en
   `app/_layout.js` (es obligatorio).
2. Se define el gesto con la API moderna (`Gesture.Pan()`, `Gesture.Tap()`…),
   se encadena la configuración y se pasa a `<GestureDetector>`:
   `onBegin`, `onUpdate`, `onEnd` se ejecutan como *worklets* en el hilo de UI.

```jsx
import 'react-native-gesture-handler';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const desplazamientoX = useSharedValue(0);

const arrastre = Gesture.Pan()
  .activeOffsetX([-12, 12])           // solo se activa con movimiento horizontal
  .onUpdate((evento) => {
    desplazamientoX.value += evento.changeX;
  })
  .onEnd(() => {
    desplazamientoX.value = withSpring(0); // vuelve a su sitio al soltar
  });

const estilo = useAnimatedStyle(() => ({
  transform: [{ translateX: desplazamientoX.value }],
}));

<GestureDetector gesture={arrastre}>
  <Animated.View style={[styles.tarjeta, estilo]}>…</Animated.View>
</GestureDetector>
```

* Antes se usaba `PanGestureHandler` con `Annotated.Event`; la API actual
  (`Gesture.Pan()` + `GestureDetector`) permite combinar gestos con
  `Gesture.Simultaneous(...)` o `Gesture.Exclusive(...)`.
* `activeOffsetX` evita capturar el gesto mientras el usuario solo hace scroll
  vertical.
* En web, Gesture Handler funciona con ratón y táctil (los worklets los emula
  Reanimated sobre el hilo principal).

Aplicado en este paso:

* `app/_layout.js`: `import 'react-native-gesture-handler';` y
  `GestureHandlerRootView` como raíz de todos los proveedores y del `Stack`.
* `src/components/TarjetaArrastrable.js`: tarjeta con `Gesture.Pan()`,
  `activeOffsetX([-12, 12])`, seguimiento de `changeX` en un shared value y
  retorno con `withSpring(0)` al soltar.
* `src/components/DemoNativos.js`: añade la tarjeta como séptimo bloque («Arrástrame»).

**Comprobación:** en `/`, arrastrar la tarjeta morada hacia un lado la mueve
con el dedo (o el ratón en web) y al soltarla vuelve a su sitio con un muelle;
el scroll vertical de la página sigue funcionando.

<!-- siguiente-paso -->
