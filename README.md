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
| `tema-4` | Persistencia local | ✅ en la rama `tema-4` |
| `tema-5` | TanStack Query | pendiente |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
