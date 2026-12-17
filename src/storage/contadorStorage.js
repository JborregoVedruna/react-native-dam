/**
 * @fileoverview Persistencia del contador global con AsyncStorage.
 *
 * AsyncStorage es el equivalente nativo de `localStorage`: un almacén
 * clave-valor **asíncrono** (devuelve Promesas) que guarda **solo strings**.
 * Para guardar números u objetos hay que convertirlos con `String()` o
 * `JSON.stringify()`.
 *
 * Este módulo concentra las tres operaciones (leer, guardar y borrar) para no
 * repetir la clave ni el `try/catch` por la app.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Clave del almacén. Se usa un prefijo propio (`@react_native_dam/`) para no
 * chocar con datos de otras apps o librerías.
 *
 * @type {string}
 */
const CLAVE_CONTADOR = '@react_native_dam/contador';

/**
 * Lee el contador guardado.
 *
 * @returns {Promise<number|null>} El valor guardado, o `null` si no hay nada o
 *   el dato está corrupto.
 */
export async function leerContador() {
  try {
    const valor = await AsyncStorage.getItem(CLAVE_CONTADOR);
    if (valor === null) return null;

    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
  } catch (fallo) {
    console.warn('No se pudo leer el contador guardado:', fallo.message);
    return null;
  }
}

/**
 * Guarda el contador. AsyncStorage solo acepta strings, de ahí `String(valor)`.
 *
 * @param {number} valor - Valor a persistir.
 * @returns {Promise<void>}
 */
export async function guardarContador(valor) {
  try {
    await AsyncStorage.setItem(CLAVE_CONTADOR, String(valor));
  } catch (fallo) {
    console.warn('No se pudo guardar el contador:', fallo.message);
  }
}

/**
 * Borra el contador guardado (equivale a un `reset` que también limpia disco).
 *
 * @returns {Promise<void>}
 */
export async function borrarContador() {
  try {
    await AsyncStorage.removeItem(CLAVE_CONTADOR);
  } catch (fallo) {
    console.warn('No se pudo borrar el contador guardado:', fallo.message);
  }
}
