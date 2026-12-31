/**
 * @fileoverview Pantalla de inicio (`app/(tabs)/index.js`, ruta `/`).
 *
 * Clon de `src/pages/Home.jsx` de react-dam: solo muestra el título de
 * bienvenida dentro de la tarjeta grande centrada. La navegación está en la
 * cabecera de `MainLayout`, igual que en el proyecto original.
 */

import { Text, View, Pressable, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import MainLayout from '../../src/layouts/MainLayout';
import { colores } from '../../src/theme/colores';
import { webData } from '../../src/theme/web';

const TEMAS = [
  {
    id: 'estado',
    icono: '01',
    titulo: 'Estado y contadores',
    descripcion:
      'Ejemplos para entender el estado local, los hooks y el estado compartido.',
    apuntes: [
      {
        titulo: 'Contador local',
        detalle: 'Estado en un componente',
        href: '/contador',
      },
      {
        titulo: 'Contador con hook',
        detalle: 'Lógica reutilizable con un hook propio',
        href: '/contadorcustom',
      },
      {
        titulo: 'Contador global · ejemplo 1',
        detalle: 'Estado compartido entre componentes',
        href: '/contadorglobal/1',
      },
      {
        titulo: 'Contador global · ejemplo 2',
        detalle: 'Otro contador con estado compartido',
        href: '/contadorglobal/2',
      },
    ],
  },
  {
    id: 'apis',
    icono: '02',
    titulo: 'Consumo de APIs',
    descripcion:
      'Consulta datos externos y presenta los resultados en una lista.',
    apuntes: [
      {
        titulo: 'Rick y Morty',
        detalle: 'Petición de datos y paginación',
        href: '/rickymorty',
      },
    ],
  },
];

/**
 * Ruta `/`: índice de los ejemplos, agrupados por tema.
 *
 * @returns {JSX.Element} Índice de temas y ejemplos.
 */
export default function Home() {
  return (
    <MainLayout>
      <View style={styles.contenido}>
        <Text style={styles.sobreTitulo}>GUÍA DE ESTUDIO · DAM</Text>
        <Text style={styles.titulo}>Apuntes y ejemplos</Text>
        <Text style={styles.introduccion}>
          Elige un tema para explorar las prácticas y los conceptos de cada
          ejemplo.
        </Text>

        <View style={styles.temas}>
          {TEMAS.map((tema) => (
            <View key={tema.id} style={styles.tarjetaTema}>
              <View style={styles.cabeceraTema}>
                <Text style={styles.numeroTema}>{tema.icono}</Text>
                <Text style={styles.tituloTema}>{tema.titulo}</Text>
              </View>
              <Text style={styles.descripcionTema}>{tema.descripcion}</Text>
              <View style={styles.listaApuntes}>
                {tema.apuntes.map((apunte) => (
                  <Link key={apunte.href} href={apunte.href} asChild>
                    <Pressable
                      accessibilityRole="link"
                      style={styles.enlaceApunte}
                      {...webData('enlace-apunte')}
                    >
                      <View style={styles.textosApunte}>
                        <Text style={styles.tituloApunte}>{apunte.titulo}</Text>
                        <Text style={styles.detalleApunte}>
                          {apunte.detalle}
                        </Text>
                      </View>
                      <Text style={styles.flecha}>→</Text>
                    </Pressable>
                  </Link>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  contenido: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  sobreTitulo: {
    marginBottom: 8,
    color: colores.acentoFuerte,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  titulo: {
    marginBottom: 8,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    color: colores.textoTitulo,
    letterSpacing: -0.7,
  },
  introduccion: {
    maxWidth: 580,
    marginBottom: 28,
    color: colores.textoSecundario,
    fontSize: 16,
    lineHeight: 24,
  },
  temas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: 18,
  },
  tarjetaTema: {
    flexGrow: 1,
    flexBasis: 340,
    minWidth: 260,
    padding: 20,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 16,
    backgroundColor: colores.superficie,
  },
  cabeceraTema: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  numeroTema: {
    color: colores.acentoFuerte,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  tituloTema: {
    flexShrink: 1,
    color: colores.textoTitulo,
    fontSize: 19,
    fontWeight: '700',
  },
  descripcionTema: {
    marginBottom: 14,
    color: colores.textoSecundario,
    fontSize: 14,
    lineHeight: 21,
  },
  listaApuntes: {
    gap: 4,
  },
  enlaceApunte: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  textosApunte: {
    flex: 1,
    gap: 2,
  },
  tituloApunte: {
    color: colores.textoTitulo,
    fontSize: 15,
    fontWeight: '600',
  },
  detalleApunte: {
    color: colores.textoSecundario,
    fontSize: 13,
    lineHeight: 18,
  },
  flecha: {
    color: colores.acentoFuerte,
    fontSize: 18,
    fontWeight: '600',
  },
});
