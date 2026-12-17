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
| `tema-3` | Estilos y Flexbox | ✅ en la rama `tema-3` |
| `tema-4` | Persistencia local | pendiente |
| `tema-5` | TanStack Query | pendiente |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
