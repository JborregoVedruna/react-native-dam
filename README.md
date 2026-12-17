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
| `tema-5` | TanStack Query | ✅ en la rama `tema-5` |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
