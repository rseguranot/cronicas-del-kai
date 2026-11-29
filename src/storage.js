const db = new Promise((resolve, reject) => {
  const request = indexedDB.open('senderos-kai', 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('books');
    request.result.createObjectStore('runs');
    request.result.createObjectStore('settings');
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function useStore(name, mode, operation) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(name, mode);
    const request = operation(transaction.objectStore(name));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error ?? new Error('No se pudo guardar en el dispositivo.'));
    transaction.onerror = event => reject(event.target.error ?? transaction.error ?? new Error('No se pudo guardar en el dispositivo.'));
  });
}

export const load = (store, id) => useStore(store, 'readonly', items => items.get(id));
export const save = (store, id, value) => useStore(store, 'readwrite', items => items.put(value, id));
export const remove = (store, id) => useStore(store, 'readwrite', items => items.delete(id));
export const list = store => useStore(store, 'readonly', items => items.getAll());
