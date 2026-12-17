/**
 * @fileoverview Hook `useAppState`: estado del ciclo de vida de la app.
 *
 * Las apps móviles no se cierran al cambiar de aplicación: quedan congeladas en
 * segundo plano. `AppState` avisa de las transiciones entre `'active'`,
 * `'background'` e `'inactive'`; aquí se encapsula la suscripción para que el
 * componente que lo use solo reciba el estado actual y no tenga que limpiar
 * el listener.
 */

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Devuelve el estado actual de la app (`'active' | 'background' | 'inactive'`).
 *
 * @returns {string} Estado del ciclo de vida de la app.
 */
export default function useAppState() {
  // Paso 1: Estado inicial con el valor que expone AppState.
  const [estadoApp, setEstadoApp] = useState(AppState.currentState);

  // Paso 2: Suscribirse al evento 'change'. La suscripción devuelta se limpia
  // en el return del efecto para no dejar listeners colgados.
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (nuevoEstado) => {
      setEstadoApp(nuevoEstado);
    });

    return () => {
      suscripcion.remove();
    };
  }, []);

  return estadoApp;
}
