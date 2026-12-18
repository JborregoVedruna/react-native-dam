/**
 * @fileoverview Lista paginada de personajes de Rick y Morty.
 *
 * Port de `src/components/RickYMortyList.jsx` de react-dam. La interfaz es la
 * misma del original: título, rejilla de tarjetas con los nombres, botones
 * `Anterior`/`Siguiente` y el indicador `pagina: N`.
 *
 * Por dentro se mantienen las mejoras de los temas: los datos se piden con
 * `useQuery` de TanStack Query (Tema 5: caché por `queryKey`, reintentos y
 * estados `isPending`/`isFetching`/`isError`) y `useAppState` (Tema 6)
 * vuelve a pedir la página actual al regresar a primer plano. Esa información
 * de estado no se pinta para no añadir elementos que no existen en react-dam.
 *
 * En web la rejilla imita `grid-template-columns: repeat(auto-fill, minmax(180px, 1fr))`
 * calculando columnas y ancho de cada tarjeta a partir del ancho disponible.
 */

import { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Boton from './Boton';
import useAppState from '../customhooks/useAppState';
import { colores } from '../theme/colores';
import { elementoRickNativo } from '../theme/estilosNativos';
import { fuenteMono } from '../theme/tipografia';
import { webData } from '../theme/web';

/** Separación entre tarjetas y columnas (12 px como en react-dam). */
const HUECO = 12;

/** Ancho mínimo de cada tarjeta en la rejilla original. */
const ANCHO_MINIMO = 180;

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
 * Calcula cuántas columnas caben según el ancho disponible: en escritorio
 * replica `repeat(auto-fill, minmax(180px, 1fr))` y en móvil los mismos cortes
 * que la hoja de estilos original (2 columnas hasta 440 px y 1 por debajo).
 *
 * @param {number} ancho - Ancho disponible de la lista.
 * @returns {number} Número de columnas (al menos 1).
 */
function calcularColumnas(ancho) {
  if (ancho <= 0 || ancho <= 440) return 1;
  if (ancho <= 640) return 2;
  return Math.max(1, Math.floor((ancho + HUECO) / (ANCHO_MINIMO + HUECO)));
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
  const [ancho, setAncho] = useState(0);

  // Paso 2: `useQuery` lee de la caché identificada por `queryKey`. Cambiar
  // `page` crea una entrada nueva `['personajes', page]`.
  const { data, refetch } = useQuery({
    queryKey: ['personajes', page],
    queryFn: () => pedirPersonajes(page),
    staleTime: 5 * 60 * 1000, // esta consulta aguanta 5 minutos "fresca"
  });

  // Paso 3: Ciclo de vida (Tema 6). Al volver a primer plano (`active`) desde
  // otro estado se repite la consulta de la página actual con `refetch()`.
  const estadoApp = useAppState();
  const estadoAnterior = useRef(estadoApp);

  useEffect(() => {
    if (estadoAnterior.current !== 'active' && estadoApp === 'active') {
      refetch();
    }
    estadoAnterior.current = estadoApp;
  }, [estadoApp, refetch]);

  const items = data?.results ?? [];
  const columnas = calcularColumnas(ancho);
  const anchoElemento =
    ancho > 0 ? (ancho - HUECO * (columnas - 1)) / columnas : undefined;

  // Paso 4: Cabecera de la lista con el título original.
  const cabecera = (
    <Text style={styles.titulo} {...webData('titulo-rick')}>
      Lista de elementos
    </Text>
  );

  // Paso 5: Pie con los botones Anterior/Siguiente y el indicador de página.
  const pie = (
    <View style={styles.pie}>
      <View style={styles.paginacion} {...webData('paginacion')}>
        <Boton
          etiqueta="Anterior"
          onPress={() => setPage((valor) => Math.max(1, valor - 1))}
          disabled={page === 1}
        />
        <Boton
          etiqueta="Siguiente"
          onPress={() => setPage((valor) => valor + 1)}
        />
      </View>
      <Text style={styles.pagina} {...webData('pagina')}>
        pagina: {page}
      </Text>
    </View>
  );

  return (
    <View
      style={styles.contenedor}
      onLayout={(evento) => setAncho(evento.nativeEvent.layout.width)}
    >
      <FlatList
        // Al cambiar de columnas hay que remontar la lista (requisito de FlatList).
        key={`columnas-${columnas}`}
        data={items}
        keyExtractor={(item) => String(item.id)}
        numColumns={columnas}
        style={styles.lista}
        contentContainerStyle={styles.listaContenido}
        columnWrapperStyle={columnas > 1 ? styles.fila : undefined}
        ListHeaderComponent={cabecera}
        ListFooterComponent={pie}
        renderItem={({ item }) => (
          <View
            style={[
              styles.elemento,
              elementoRickNativo,
              anchoElemento ? { width: anchoElemento } : null,
            ]}
            {...webData('elemento-rick')}
          >
            <Text style={styles.textoElemento} {...webData('elemento-rick-texto')}>
              {item.name}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
  },
  lista: {
    flex: 1,
    width: '100%',
  },
  listaContenido: {
    width: '100%',
  },
  titulo: {
    marginTop: 4,
    marginBottom: 28,
    fontSize: 42,
    fontWeight: '600',
    lineHeight: 46,
    letterSpacing: -1,
    color: colores.textoTitulo,
    textAlign: 'center',
  },
  fila: {
    gap: HUECO,
  },
  elemento: {
    width: '100%',
    marginBottom: HUECO,
    paddingVertical: 14,
    paddingLeft: 20,
    paddingRight: 16,
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 12,
    overflow: 'hidden',
  },
  textoElemento: {
    fontSize: 16,
    fontWeight: '500',
    color: colores.textoTitulo,
    textAlign: 'left',
  },
  pie: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
    paddingBottom: 12,
  },
  paginacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagina: {
    marginTop: 18,
    paddingVertical: 6,
    paddingHorizontal: 14,
    fontFamily: fuenteMono,
    fontSize: 13,
    lineHeight: 21,
    color: colores.acentoFuerte,
    backgroundColor: colores.acentoSuave,
    borderWidth: 1,
    borderColor: colores.acentoBorde,
    borderRadius: 999,
    overflow: 'hidden',
    textAlign: 'center',
  },
});
