// cwOS secure storage. By TheFarawayDev.
//
// Everything cwOS saves on the device (activity logs, shortcuts, settings, the student's
// profile, cached class lists, admin changes) is encrypted with AES-GCM 256 before it is
// written. The key is created on this device, kept in the extension's own IndexedDB as a
// non-extractable CryptoKey (it can be used but never read or copied out), and is never
// sent anywhere. Copying the storage to another device gives unreadable data.
//
// Works in the background service worker and in cwOS pages: it sets self.rosSecure.
(() => {
  const DB = 'ros-secure';
  const STORE = 'keys';
  const KEY_ID = 'device-v1';
  const PREFIX = 'enc1:';
  let keyPromise = null;

  function openDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function idb(mode, fn) {
    return openDb().then((db) => new Promise((res, rej) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); res(req && req.result); };
      tx.onerror = () => { db.close(); rej(tx.error); };
    }));
  }

  function deviceKey() {
    if (!keyPromise) {
      keyPromise = (async () => {
        let key = await idb('readonly', (s) => s.get(KEY_ID)).catch(() => null);
        if (!key) {
          key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
          await idb('readwrite', (s) => s.put(key, KEY_ID));
          // Another cwOS page may have made one at the same moment: always use the stored one.
          key = (await idb('readonly', (s) => s.get(KEY_ID))) || key;
        }
        return key;
      })();
      keyPromise.catch(() => { keyPromise = null; });
    }
    return keyPromise;
  }

  const toB64 = (buf) => {
    let s = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  async function encrypt(value) {
    const key = await deviceKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(JSON.stringify(value));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
    return PREFIX + toB64(iv) + '.' + toB64(ct);
  }

  async function decrypt(stored) {
    if (typeof stored !== 'string' || !stored.startsWith(PREFIX)) return stored; // older plain value
    try {
      const [ivB64, ctB64] = stored.slice(PREFIX.length).split('.');
      const key = await deviceKey();
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(ivB64) }, key, fromB64(ctB64));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch {
      return undefined; // wrong device or damaged: treat as not set
    }
  }

  async function get(keys) {
    const raw = await chrome.storage.local.get(keys);
    const out = {};
    await Promise.all(Object.keys(raw).map(async (k) => {
      const v = await decrypt(raw[k]);
      if (v !== undefined) out[k] = v;
    }));
    return out;
  }

  async function set(obj) {
    const enc = {};
    await Promise.all(Object.keys(obj).map(async (k) => { enc[k] = await encrypt(obj[k]); }));
    return chrome.storage.local.set(enc);
  }

  self.rosSecure = { get, set, encrypt, decrypt, ready: deviceKey };
})();
