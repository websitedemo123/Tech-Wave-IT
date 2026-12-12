const DB_NAME = 'craftgrid_media_db_v1';
const STORE_NAME = 'videos';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalVideoFile(file: File): Promise<string> {
  const db = await openMediaDb();
  const id = `idb-video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(file, id);
    tx.oncomplete = () => resolve(`idb://${id}`);
    tx.onerror = () => reject(tx.error);
  });
}

export async function resolveVideoUrl(url: string): Promise<string> {
  if (!url.startsWith('idb://')) return url;
  const key = url.slice('idb://'.length);
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => {
      const blob = req.result as Blob | undefined;
      if (!blob) {
        reject(new Error('Video not found in local store'));
        return;
      }
      resolve(URL.createObjectURL(blob));
    };
    req.onerror = () => reject(req.error);
  });
}
