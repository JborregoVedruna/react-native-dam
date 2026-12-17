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
| `tema-2` | Componentes nativos | pendiente |
| `tema-3` | Estilos y Flexbox | pendiente |
| `tema-4` | Persistencia local | pendiente |
| `tema-5` | TanStack Query | pendiente |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
