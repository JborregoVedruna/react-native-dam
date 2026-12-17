/**
 * @fileoverview Pantalla del contador local (`app/(tabs)/contador/index.js`,
 * ruta `/contador`).
 *
 * Clon de la ruta `contador` de `MyRouter.jsx`: renderiza `<Contador/>` sin
 * título adicional ni botón de decremento, igual que react-dam.
 */

import MainLayout from '../../../src/layouts/MainLayout';
import Contador from '../../../src/components/Contador';

/**
 * Ruta `/contador`: muestra el contador con estado local y su botón `+`.
 *
 * @returns {JSX.Element} Pantalla del contador.
 */
export default function ContadorPage() {
  return (
    <MainLayout>
      <Contador />
    </MainLayout>
  );
}
