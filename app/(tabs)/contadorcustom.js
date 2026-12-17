/**
 * @fileoverview Pantalla del contador con hook personalizado
 * (`app/contadorcustom.js`, ruta `/contadorcustom`).
 */

import MainLayout from '../../src/layouts/MainLayout';
import ContadorCustom from '../../src/components/ContadorCustom';

/**
 * Ruta `/contadorcustom`: muestra el contador que usa `useCounter`.
 *
 * @returns {JSX.Element} Pantalla del contador personalizado.
 */
export default function ContadorCustomPage() {
  return (
    <MainLayout titulo="Contador custom">
      <ContadorCustom initialValue={0} />
    </MainLayout>
  );
}
