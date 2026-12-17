/**
 * @fileoverview Hook personalizado `useCount`: acceso al contador global.
 *
 * Envuelve `useContext(CountContext)` para que cualquier componente lea el
 * contador sin conocer el archivo del contexto y para avisar con un error
 * claro si se usa fuera del `<CountProvider>`.
 */

import { useContext } from 'react';
import { CountContext } from '../context/CountContext/CountContext';

/**
 * Devuelve el estado global del contador publicado por `CountProvider`.
 *
 * @returns {{ count: number, setCount: React.Dispatch<React.SetStateAction<number>> }}
 *   El valor actual y su setter.
 * @throws {Error} Si se llama fuera de un `<CountProvider>`.
 */
export default function useCount() {
  const contexto = useContext(CountContext);

  if (!contexto) {
    throw new Error('useCount debe usarse dentro de <CountProvider>');
  }

  return contexto;
}
