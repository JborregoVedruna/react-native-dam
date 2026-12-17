/**
 * @fileoverview Provider del contexto del contador global con persistencia.
 *
 * Equivale a `src/context/CountContext/CountProvider.jsx` de react-dam: guarda
 * el estado con `useState` y lo publica para toda la app desde `app/_layout.js`.
 *
 * Patrón «leer al montar y guardar al cambiar»:
 *   1. Al montar se lee el valor guardado en AsyncStorage y se pinta.
 *   2. Cada cambio posterior se guarda en AsyncStorage.
 *   3. `reiniciar` pone el estado a 0 y borra la clave del almacén.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CountContext } from './CountContext';
import {
  leerContador,
  guardarContador,
  borrarContador,
} from '../../storage/contadorStorage';

/**
 * Provee `{ count, setCount, reiniciar, cargando }` a toda la app.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Árbol de componentes que recibe el contexto.
 * @returns {JSX.Element} Provider del contexto.
 */
export function CountProvider({ children }) {
  // Paso 1: Estado global del contador y bandera de carga inicial.
  const [count, setCountState] = useState(0);
  const [cargado, setCargado] = useState(false);

  // Evita que el efecto de guardado reescriba el valor después de un reinicio.
  const reinicioPendiente = useRef(false);

  // Paso 2: Leer al montar. La bandera `cargado` evita guardar un 0 antes de
  // haber leído y evita parpadeos en la interfaz.
  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      const guardado = await leerContador();
      if (cancelado) return;
      if (guardado !== null) setCountState(guardado);
      setCargado(true);
    }

    cargar();

    return () => {
      cancelado = true;
    };
  }, []);

  // Paso 3: Guardar al cambiar (solo después de la carga inicial).
  useEffect(() => {
    if (!cargado) return;

    if (reinicioPendiente.current) {
      reinicioPendiente.current = false;
      return;
    }

    guardarContador(count);
  }, [count, cargado]);

  // Paso 4: Setter con la misma firma que `useState` (valor o función).
  const setCount = useCallback((valorOSetter) => {
    setCountState((anterior) =>
      typeof valorOSetter === 'function' ? valorOSetter(anterior) : valorOSetter,
    );
  }, []);

  // Paso 5: Reiniciar = estado a 0 + borrar la clave de AsyncStorage.
  const reiniciar = useCallback(() => {
    setCountState((anterior) => {
      if (anterior !== 0) reinicioPendiente.current = true;
      return 0;
    });
    borrarContador();
  }, []);

  // Paso 6: Publicar el valor memoizado para no re-renderizar de más.
  const value = useMemo(
    () => ({ count, setCount, reiniciar, cargando: !cargado }),
    [count, setCount, reiniciar, cargado],
  );

  return <CountContext.Provider value={value}>{children}</CountContext.Provider>;
}
