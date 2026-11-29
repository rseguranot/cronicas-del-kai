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

const checkpointPrefix = bookId => `checkpoint:${bookId}:`;

export function saveCheckpoint(bookId, name, run) {
  return save('settings', checkpointPrefix(bookId) + crypto.randomUUID(), { name, run, savedAt: Date.now() });
}

export async function bookCheckpoints(bookId) {
  const prefix = checkpointPrefix(bookId);
  const range = IDBKeyRange.bound(prefix, prefix + '\uffff');
  const checkpoints = await useStore('settings', 'readonly', items => items.getAll(range));
  return checkpoints.sort((a, b) => b.savedAt - a.savedAt);
}

export async function savedRuns() {
  const database = await db;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('runs', 'readonly');
    const store = transaction.objectStore('runs');
    const keys = store.getAllKeys();
    const values = store.getAll();
    transaction.oncomplete = () => resolve(new Map(keys.result.map((id, index) => [id, values.result[index]])));
    transaction.onabort = () => reject(transaction.error ?? new Error('No se pudieron leer las partidas.'));
  });
}

export async function restoreRecords(records, settings) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['books', 'runs', 'settings'], 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('No se pudo restaurar el respaldo.'));
    try {
      for (const { id, data, run } of records) {
        if (data) transaction.objectStore('books').put(data, id);
        if (run) transaction.objectStore('runs').put(run, id);
      }
      transaction.objectStore('settings').put(settings, 'preferences');
    } catch (error) { transaction.abort(); reject(error); }
  });
}
