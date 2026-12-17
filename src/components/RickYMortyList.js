/**
 * @fileoverview Lista paginada de personajes de Rick y Morty.
 *
 * Port de `src/components/RickYMortyList.jsx` de react-dam. La web usaba
 * `useEffect` + `useState` + `<ul>`; en React Native la lista se pinta con
 * `<FlatList>`, que virtualiza y solo monta los elementos visibles.
 */

import { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import Boton from './Boton';
import useAppState from '../customhooks/useAppState';
import { colores } from '../theme/colores';

/**
 * URL de la API pública usada en react-dam.
 *
 * @param {number} pagina - Número de página (empieza en 1).
 * @returns {string} URL completa de la página.
 */
const urlPagina = (pagina) => `https://rickandmortyapi.com/api/character/?page=${pagina}`;

/**
 * Lista de personajes con paginación anterior/siguiente.
 *
 * @returns {JSX.Element} Lista virtualizada con controles de paginación.
 */
export default function RickYMortyList() {
  // Paso 1: Datos de la página actual, página visible y estados de la petición.
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Paso 2: Ciclo de vida (Tema 6). `useAppState` avisa de los cambios entre
  // 'active', 'background' e 'inactive'. Cuando la app vuelve a primer plano
  // se incrementa `recarga` para repetir la petición de la página actual.
  const estadoApp = useAppState();
  const [recarga, setRecarga] = useState(0);
  const estadoAnterior = useRef(estadoApp);

  useEffect(() => {
    if (estadoAnterior.current !== 'active' && estadoApp === 'active') {
      setRecarga((valor) => valor + 1);
    }
    estadoAnterior.current = estadoApp;
  }, [estadoApp]);

  // Paso 3: Cada vez que cambia la página (o se recarga al volver a la app) se
  // vuelve a pedir la lista.
  useEffect(() => {
    // `cancelado` evita aplicar la respuesta de una petición antigua.
    let cancelado = false;

    async function cargar() {
      try {
        setCargando(true);
        setError(null);
        const respuesta = await fetch(urlPagina(page));
        if (!respuesta.ok) {
          throw new Error(`La API respondió con el código ${respuesta.status}`);
        }
        const json = await respuesta.json();
        if (!cancelado) setItems(json.results ?? []);
      } catch (fallo) {
        if (!cancelado) {
          setItems([]);
          setError(fallo.message);
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    cargar();

    // Limpieza: al desmontar o cambiar de página marcamos la petición como obsoleta.
    return () => {
      cancelado = true;
    };
  }, [page, recarga]);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Lista de elementos</Text>
      <Text style={styles.estadoApp}>
        AppState: {estadoApp} · recargas al volver: {recarga}
      </Text>

      {cargando ? <ActivityIndicator size="large" color={colores.acento} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Paso 3: FlatList en lugar de <ul> + .map() */}
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        style={styles.lista}
        contentContainerStyle={styles.listaContenido}
        renderItem={({ item }) => (
          <View style={styles.elemento}>
            <Text style={styles.textoElemento}>{item.name}</Text>
          </View>
        )}
      />

      <View style={styles.paginacion}>
        <Boton
          etiqueta="Anterior"
          onPress={() => setPage((valor) => valor - 1)}
          disabled={page === 1 || cargando}
        />
        <Boton
          etiqueta="Siguiente"
          onPress={() => setPage((valor) => valor + 1)}
          disabled={cargando}
        />
      </View>

      <Text style={styles.pagina}>pagina: {page}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: colores.textoTitulo,
    marginBottom: 4,
  },
  estadoApp: {
    fontSize: 12,
    color: colores.textoSecundario,
    marginBottom: 10,
  },
  lista: {
    width: '100%',
    maxWidth: 880,
  },
  listaContenido: {
    gap: 8,
    paddingBottom: 12,
  },
  elemento: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
  },
  textoElemento: {
    fontSize: 15,
    fontWeight: '500',
    color: colores.textoTitulo,
  },
  paginacion: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  pagina: {
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 14,
    fontSize: 13,
    color: colores.acentoFuerte,
    backgroundColor: colores.acentoSuave,
    borderRadius: 999,
    overflow: 'hidden',
  },
  error: {
    marginBottom: 10,
    color: colores.peligro,
    fontSize: 14,
    textAlign: 'center',
  },
});
