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
| `tema-7` | Compilar el APK | ✅ en la rama `tema-7` |
| `tema-8` | Despliegue en GitHub Pages | pendiente |
| `tema-9` | Componentes extra, animaciones y gestos | pendiente |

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

<!-- siguiente-paso -->
