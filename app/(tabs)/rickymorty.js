/**
 * @fileoverview Pantalla de la lista de Rick y Morty
 * (`app/rickymorty.js`, ruta `/rickymorty`).
 */

import MainLayout from '../../src/layouts/MainLayout';
import RickYMortyList from '../../src/components/RickYMortyList';

/**
 * Ruta `/rickymorty`: pinta la lista paginada de personajes.
 *
 * @returns {JSX.Element} Pantalla de Rick y Morty.
 */
export default function RickYMortyPage() {
  // `scroll={false}`: la propia FlatList de la lista gestiona el desplazamiento.
  return (
    <MainLayout scroll={false}>
      <RickYMortyList />
    </MainLayout>
  );
}
