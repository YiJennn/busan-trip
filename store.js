// 共編資料層：有 Firebase 設定就用 Firestore 即時同步，沒有就存在本機 localStorage。
import { FIREBASE_CONFIG, TRIP_ID } from './firebase-config.js?v=202612241511';

const FB_VER = '10.12.2';
const statusListeners = new Set();
let status = { mode: 'local', online: navigator.onLine, pending: false };

function setStatus(patch) {
  status = { ...status, ...patch };
  statusListeners.forEach(fn => fn(status));
}
export function onStatus(fn) { statusListeners.add(fn); fn(status); }
window.addEventListener('online', () => setStatus({ online: true }));
window.addEventListener('offline', () => setStatus({ online: false }));

// ---------- 本機版 ----------
function localStore() {
  const KEY = c => `busan-${TRIP_ID}-${c}`;
  const subs = {};
  const read = c => { try { return JSON.parse(localStorage.getItem(KEY(c))) || []; } catch { return []; } };
  const write = (c, rows) => {
    try { localStorage.setItem(KEY(c), JSON.stringify(rows)); } catch {}
    (subs[c] || []).forEach(fn => fn(rows.map(r => ({ ...r }))));
  };
  const setPath = (obj, path, val) => {
    const parts = path.split('.'); let o = obj;
    parts.slice(0, -1).forEach(p => { o[p] = o[p] && typeof o[p] === 'object' ? o[p] : {}; o = o[p]; });
    o[parts.at(-1)] = val;
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    subscribe(c, fn) { (subs[c] ||= []).push(fn); fn(read(c)); },
    async add(c, data) { const rows = read(c); rows.push({ ...data, id: uid(), createdAt: Date.now() }); write(c, rows); },
    async update(c, id, patch) {
      const rows = read(c); const r = rows.find(x => x.id === id); if (!r) return;
      Object.entries(patch).forEach(([k, v]) => setPath(r, k, v)); write(c, rows);
    },
    async remove(c, id) { write(c, read(c).filter(x => x.id !== id)); },
    async getSetting(k) { try { return JSON.parse(localStorage.getItem(KEY('setting-' + k))); } catch { return null; } },
    subscribeSetting(k, fn) { (subs['setting-' + k] ||= []).push(v => fn(v)); this.getSetting(k).then(fn); },
    async setSetting(k, v) { try { localStorage.setItem(KEY('setting-' + k), JSON.stringify(v)); } catch {} (subs['setting-' + k] || []).forEach(fn => fn(v)); },
    async seed(c, items) {
      const flag = KEY('seeded-' + c);
      try { if (localStorage.getItem(flag)) return; localStorage.setItem(flag, '1'); } catch { return; }
      if (read(c).length) return;
      write(c, items.map((d, i) => ({ ...d, id: uid() + i, createdAt: Date.now() + i })));
    },
  };
}

// ---------- Firestore 版 ----------
async function firestoreStore() {
  const app = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
  const fs = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`);
  const fbApp = app.initializeApp(FIREBASE_CONFIG);
  let db;
  try {
    db = fs.initializeFirestore(fbApp, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
  } catch { db = fs.getFirestore(fbApp); }
  const col = c => fs.collection(db, 'trips', TRIP_ID, c);
  const pendingCols = new Map();
  const track = (c, meta) => {
    pendingCols.set(c, meta.hasPendingWrites);
    setStatus({ pending: [...pendingCols.values()].some(Boolean), fromCache: meta.fromCache });
  };
  return {
    subscribe(c, fn) {
      fs.onSnapshot(col(c), { includeMetadataChanges: true }, snap => {
        track(c, snap.metadata);
        fn(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, err => { console.error(err); setStatus({ error: err.message }); });
    },
    add: (c, data) => fs.addDoc(col(c), { ...data, createdAt: Date.now() }),
    update: (c, id, patch) => fs.updateDoc(fs.doc(col(c), id), patch),
    remove: (c, id) => fs.deleteDoc(fs.doc(col(c), id)),
    subscribeSetting(k, fn) {
      fs.onSnapshot(fs.doc(db, 'trips', TRIP_ID, 'meta', 'settings'), s => fn(s.exists() ? s.data()[k] ?? null : null));
    },
    setSetting: (k, v) => fs.setDoc(fs.doc(db, 'trips', TRIP_ID, 'meta', 'settings'), { [k]: v }, { merge: true }),
    async seed(c, items) {
      const flagRef = fs.doc(db, 'trips', TRIP_ID, 'meta', 'seeded');
      await fs.runTransaction(db, async tx => {
        const flag = await tx.get(flagRef);
        if (flag.exists() && flag.data()[c]) return;
        items.forEach((d, i) => tx.set(fs.doc(col(c)), { ...d, createdAt: Date.now() + i }));
        tx.set(flagRef, { [c]: true }, { merge: true });
      });
    },
  };
}

let storePromise;
export function getStore() {
  if (!storePromise) {
    storePromise = (async () => {
      if (!FIREBASE_CONFIG) { setStatus({ mode: 'local' }); return localStore(); }
      try {
        const s = await firestoreStore();
        setStatus({ mode: 'cloud' });
        return s;
      } catch (e) {
        console.error('Firebase 載入失敗，改用本機儲存', e);
        setStatus({ mode: 'local', error: e.message });
        return localStore();
      }
    })();
  }
  return storePromise;
}
