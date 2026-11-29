import { importBook } from './import.js';

const endpoint = '__KAI_ENDPOINT__';
export const hasPersonalLibrary = endpoint.startsWith('https://');
export const validAccessKey = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);

async function request(path, key) {
  if (!hasPersonalLibrary || !validAccessKey(key)) throw new Error('Activa tu acceso personal en este dispositivo.');
  let response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    response = await fetch(new URL(path, endpoint), {
      cache: 'no-store', headers: { 'x-kai-key': key }, signal: controller.signal
    });
  } catch {
    throw new Error('No se pudo conectar con tu biblioteca. Comprueba tu conexión e inténtalo de nuevo.');
  } finally { clearTimeout(timeout); }
  if (response.status === 401) throw new Error('Este acceso ha caducado o la clave es incorrecta.');
  if (!response.ok) throw new Error('La biblioteca no pudo abrir el libro. Inténtalo de nuevo.');
  return response;
}

export const verifyAccess = key => request('access', key);

export async function fetchBook(slot, key) {
  const response = await request(slot.id, key);
  const name = slot.download.split('/').at(-1);
  return importBook(new File([await response.blob()], name, { type: 'application/zip' }), slot);
}
