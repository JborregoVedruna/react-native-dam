/**
 * @fileoverview Creación del contexto global del contador.
 *
 * Equivale a `src/context/CountContext/CountContext.js` de react-dam.
 */

import { createContext } from 'react';

// Paso 1: Crear el contexto (sin valor por defecto: lo aporta el Provider).
export const CountContext = createContext();
