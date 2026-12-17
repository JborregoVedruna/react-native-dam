/**
 * @fileoverview Lista paginada de personajes de Rick y Morty.
 *
 * Port de `src/components/RickYMortyList.jsx` de react-dam. La web usaba
 * `useEffect` + `useState`; en React Native se pinta con `<FlatList>` y los
 * datos se piden con `useQuery` de TanStack Query (Tema 5): caché por
 * `queryKey`, reintentos automáticos y estados `isPending`/`isFetching`/`isError`.
 * Además, `useAppState` (Tema 6) vuelve a pedir la página actual al regresar a
 * primer plano.
 */

import { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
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
 * Pide una página de personajes y lanza error si la respuesta no es 2xx.
 *
 * @param {number} pagina - Número de página.
 * @returns {Promise<{ info: { pages: number }, results: Array<object> }>} Respuesta JSON.
 */
async function pedirPersonajes(pagina) {
  const respuesta = await fetch(urlPagina(pagina));
  if (!respuesta.ok) {
    throw new Error(`La API respondió con el código ${respuesta.status}`);
  }
  return respuesta.json();
}

/**
 * Lista de personajes con paginación anterior/siguiente y caché de consultas.
 *
 * @returns {JSX.Element} Lista virtualizada con controles de paginación.
 */
export default function RickYMortyList() {
  // Paso 1: Página visible. Es el único estado local de navegación: los datos,
  // la carga y el error los gestiona TanStack Query.
  const [page, setPage] = useState(1);

  // Paso 2: `useQuery` lee de la caché identificada por `queryKey`. Cambiar
  // `page` crea una entrada nueva `['personajes', page]`.
  const {
    data,
    isPending, // primera carga, aún sin datos
    isFetching, // descargando (también al cambiar de página o reintentar)
    isError,
    error,
    refetch, // fuerza una recarga
    dataUpdatedAt, // marca de tiempo de los datos en caché
  } = useQuery({
    queryKey: ['personajes', page],
    queryFn: () => pedirPersonajes(page),
    staleTime: 5 * 60 * 1000, // esta consulta aguanta 5 minutos "fresca"
  });

  // Paso 3: Ciclo de vida (Tema 6). Al volver a primer plano (`active`) desde
  // otro estado se repite la consulta de la página actual con `refetch()`.
  const estadoApp = useAppState();
  const [recarga, setRecarga] = useState(0);
  const estadoAnterior = useRef(estadoApp);

  useEffect(() => {
    if (estadoAnterior.current !== 'active' && estadoApp === 'active') {
      setRecarga((valor) => valor + 1);
      refetch();
    }
    estadoAnterior.current = estadoApp;
  }, [estadoApp, refetch]);

  const items = data?.results ?? [];
  const totalPaginas = data?.info?.pages ?? 1;

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Lista de elementos</Text>
      <Text style={styles.estadoApp}>
        AppState: {estadoApp} · recargas al volver: {recarga}
      </Text>

      {/* Paso 4: Estados de la consulta. */}
      {isPending ? <ActivityIndicator size="large" color={colores.acento} /> : null}
      {isError ? <Text style={styles.error}>{error.message}</Text> : null}
      {isFetching && !isPending ? (
        <Text style={styles.actualizando}>Actualizando…</Text>
      ) : null}

      {/* Paso 5: FlatList en lugar de <ul> + .map() */}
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
          onPress={() => setPage((valor) => Math.max(1, valor - 1))}
          disabled={page === 1 || isFetching}
        />
        <Boton
          etiqueta="Siguiente"
          onPress={() => setPage((valor) => valor + 1)}
          disabled={isFetching || page >= totalPaginas}
        />
      </View>

      <View style={styles.estadoFila}>
        <Text style={styles.pagina}>
          pagina: {page} / {totalPaginas}
        </Text>
        <Boton etiqueta="Reintentar" onPress={refetch} />
      </View>

      {dataUpdatedAt ? (
        <Text style={styles.cache}>
          Datos de caché actualizados a las{' '}
          {new Date(dataUpdatedAt).toLocaleTimeString()}
        </Text>
      ) : null}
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
  estadoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  pagina: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    fontSize: 13,
    color: colores.acentoFuerte,
    backgroundColor: colores.acentoSuave,
    borderRadius: 999,
    overflow: 'hidden',
  },
  cache: {
    marginTop: 8,
    fontSize: 12,
    color: colores.textoSecundario,
  },
  actualizando: {
    marginBottom: 6,
    fontSize: 13,
    color: colores.textoSecundario,
  },
  error: {
    marginBottom: 10,
    color: colores.peligro,
    fontSize: 14,
    textAlign: 'center',
  },
});
