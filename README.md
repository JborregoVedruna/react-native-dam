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
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | ✅ en la rama `tema-9` |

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
