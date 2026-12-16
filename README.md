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
| `tema-2` | Componentes nativos | ✅ en la rama `tema-2` |
| `tema-3` | Estilos y Flexbox | pendiente |
| `tema-4` | Persistencia local | pendiente |
| `tema-5` | TanStack Query | pendiente |
| `tema-6` | Área segura, teclado y ciclo de vida | pendiente |
| `tema-7` | Compilar el APK | pendiente |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
