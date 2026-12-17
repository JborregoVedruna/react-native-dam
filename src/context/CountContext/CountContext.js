/**
 * @fileoverview Creación del contexto global del contador.
 *
 * Equivale a `src/context/CountContext/CountContext.js` de react-dam.
 */

import { createContext } from 'react';

// Paso 1: Crear el contexto. El valor por defecto es `null` para poder
// detectar con el hook `useCount` si alguien lo usa fuera del Provider.
export const CountContext = createContext(null);
