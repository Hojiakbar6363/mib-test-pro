// Hujjatlar IndexedDB’da saqlanadi (asl fayl + ajratilgan matn).
import { BUILTIN_DOCS } from '../data/laws.js';

const open = () => new Promise((resolve, reject) => {
  const req = indexedDB.open('mib-test-pro', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('docs', { keyPath: 'id' });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('docs', mode);
    const req = action(tx.objectStore('docs'));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onabort = tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function listDocuments() {
  const saved = await run('readonly', (s) => s.getAll());
  return [...saved.sort((a, b) => b.added - a.added), ...BUILTIN_DOCS];
}
export const getDocument = async (id) =>
  BUILTIN_DOCS.find((d) => d.id === id) ?? run('readonly', (s) => s.get(id));
export const saveDocument = (doc) => run('readwrite', (s) => s.put(doc));
export const deleteDocument = (id) => run('readwrite', (s) => s.delete(id));
