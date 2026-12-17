/**
 * @fileoverview Pantalla del contador con hook personalizado
 * (`app/(tabs)/contadorcustom.js`, ruta `/contadorcustom`).
 *
 * Clon de la ruta `contadorcustom` de `MyRouter.jsx`: muestra directamente
 * `<ContadorCustom/>`, sin título adicional.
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
    <MainLayout>
      <ContadorCustom initialValue={0} />
    </MainLayout>
  );
}
