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
| `tema-6` | Área segura, teclado y ciclo de vida | ✅ en la rama `tema-6` |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
