import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const cacheKey = (uid: string) => `pennywise.v1.${uid}`;
function readCache(uid: string): unknown {
  try { const r = localStorage.getItem(cacheKey(uid)); return r ? JSON.parse(r) : null; } catch { return null; }
}

export async function loadData(uid: string): Promise<{ data: unknown; warning?: string }> {
  const cached = readCache(uid);
  if (!db) return { data: cached };
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    const payload = snap.exists() ? snap.data().payload : null;
    return { data: typeof payload === 'string' ? JSON.parse(payload) : cached };
  } catch {
    return { data: cached, warning: 'Could not reach the cloud. Showing data saved on this device.' };
  }
}

export function createSaver(uid: string, onStatus: (warning: string | null) => void) {
  let timer: number | undefined;
  let latest: unknown = null;
  let dirty = false;
  const push = async () => {
    if (!dirty || !db) return;
    dirty = false;
    try {
      await setDoc(doc(db, 'users', uid), { payload: JSON.stringify(latest), updatedAt: serverTimestamp() });
      onStatus(null);
    } catch {
      dirty = true;
      onStatus('Saved on this device, but syncing to the cloud failed. We’ll retry on your next change.');
    }
  };
  return {
    save(data: unknown) {
      latest = data; dirty = true;
      try { localStorage.setItem(cacheKey(uid), JSON.stringify(data)); } catch { /* storage full or blocked */ }
      window.clearTimeout(timer);
      timer = window.setTimeout(push, 500);
    },
    flush() { window.clearTimeout(timer); return push(); },
  };
}
