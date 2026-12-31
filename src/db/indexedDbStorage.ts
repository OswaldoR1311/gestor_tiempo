const DB_NAME = 'organizador-tiempo';
const STORE = 'kv';
const KEY = 'sqlite-snapshot';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('No se pudo abrir IndexedDB'));
  });
}

export async function loadSnapshot(): Promise<Uint8Array | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const req = store.get(KEY);
    req.onsuccess = () => {
      const value = req.result as ArrayBuffer | Uint8Array | undefined;
      if (!value) {
        resolve(null);
        return;
      }
      resolve(value instanceof Uint8Array ? value : new Uint8Array(value));
    };
    req.onerror = () => reject(req.error ?? new Error('No se pudo leer snapshot'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveSnapshot(data: Uint8Array): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    // Store a plain ArrayBuffer copy to avoid issues with typed array views
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    const req = store.put(copy.buffer, KEY);
    req.onerror = () => reject(req.error ?? new Error('No se pudo guardar snapshot'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Error en transacción IndexedDB'));
  });
}

export async function clearSnapshot(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('No se pudo limpiar snapshot'));
  });
}
