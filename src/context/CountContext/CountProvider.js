/**
 * @fileoverview Provider del contexto del contador global.
 *
 * Equivale a `src/context/CountContext/CountProvider.jsx` de react-dam: guarda
 * el estado con `useState` y lo publica para toda la app desde `app/_layout.js`.
 */

import { useState } from 'react';
import { CountContext } from './CountContext';

/**
 * Provee `{ count, setCount }` a todos los componentes que estén dentro.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Árbol de componentes que recibe el contexto.
 * @returns {JSX.Element} Provider del contexto.
 */
export function CountProvider({ children }) {
  // Paso 1: Estado global del contador.
  const [count, setCount] = useState(0);

  // Paso 2: Publicar el valor y el setter para cualquier pantalla.
  return (
    <CountContext.Provider value={{ count, setCount }}>
      {children}
    </CountContext.Provider>
  );
}
