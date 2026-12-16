/**
 * @fileoverview Hook personalizado `useCounter`.
 *
 * Port de `src/customhooks/useCounter.js` de react-dam. Encapsula el estado del
 * contador y devuelve el valor junto a tres acciones (incrementar, decrementar
 * y reiniciar) para reutilizarlo en cualquier componente.
 */

import { useState } from 'react';

/**
 * Contador reutilizable.
 *
 * @param {number} [valorInicial=0] - Valor de partida y valor del `reset`.
 * @returns {[number, () => void, () => void, () => void]} `[count, increment, decrement, reset]`.
 */
export default function useCounter(valorInicial = 0) {
  // Paso 1: Estado local del contador.
  const [count, setCount] = useState(valorInicial);

  // Paso 2: Acciones. Usamos la forma funcional del setter para no depender
  // de un `count` que puede estar desactualizado en el cierre.
  const increment = () => setCount((valor) => valor + 1);
  const decrement = () => setCount((valor) => valor - 1);
  const reset = () => setCount(valorInicial);

  return [count, increment, decrement, reset];
}
