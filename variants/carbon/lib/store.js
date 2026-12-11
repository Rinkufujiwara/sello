// Where the answers live: only in this browser. Nothing in this file talks to a server.
//
// Two ways to keep them, chosen by the user on first use:
//   locked  — localStorage, encrypted with AES-GCM (256-bit). The key is derived from the user's passphrase with
//             PBKDF2-SHA256, 600,000 rounds (OWASP Password Storage Cheat Sheet). The passphrase and the key are
//             never stored; someone who opens the same browser later sees only ciphertext.
//   session — memory only: nothing is written to the device; gone when the page is closed. For shared computers.
// A locked box not used for 90 days is deleted the next time Sello is opened.
// An exported file is encrypted the same way, so it can be carried to another device without being readable.

export const ITER = 600000;
export const MAX_IDLE_DAYS = 90;
const K = { locked: 'sello.v3', session: 'sello.v3s', legacy: 'sello.v2', last: 'sello.last' };
const te = new TextEncoder(), td = new TextDecoder();

const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export const newSalt = () => crypto.getRandomValues(new Uint8Array(16));

export async function deriveKey(pass, salt, iter = ITER) {
  const base = await crypto.subtle.importKey('raw', te.encode(String(pass).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(key, salt, obj, iter = ITER) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))));
  return { app: 'sello', v: 3, kdf: 'PBKDF2-SHA256', iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
}
// Throws when the passphrase is wrong (AES-GCM authentication fails)
export async function unseal(key, box) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
  return JSON.parse(td.decode(pt));
}
// iter must be Sello's own: a file cannot ask for a cost that hangs the tab
export const isBox = x => !!(x && x.app === 'sello' && x.v === 3 && x.iter === ITER && x.salt && x.iv && x.ct);
export const saltOf = box => unb64(box.salt);

const read = (st, k) => { try { return JSON.parse(st.getItem(k) || 'null'); } catch (_) { return null; } };

// What this browser holds right now
export function found() {
  const last = Number(localStorage.getItem(K.last) || 0);
  if (last && Date.now() - last > MAX_IDLE_DAYS * 864e5) wipe();
  return { locked: read(localStorage, K.locked), session: read(sessionStorage, K.session), legacy: read(localStorage, K.legacy) };
}

// The vault: how this tab saves. mode null = nothing is saved yet (answers live only in this page).
export function vault() {
  let mode = null, key = null, salt = null, chain = Promise.resolve();
  return {
    get mode() { return mode; },
    get key() { return key; },
    get salt() { return salt; },
    lock(k, s) { mode = 'locked'; key = k; salt = s; sessionStorage.removeItem(K.session); localStorage.removeItem(K.legacy); },
    // "not saved": the answers stay in this page's memory only (sessionStorage would come back with "reopen closed tab")
    session() { mode = 'session'; key = null; salt = null; localStorage.removeItem(K.locked); localStorage.removeItem(K.legacy); sessionStorage.removeItem(K.session); localStorage.removeItem(K.last); },
    // saves run one after another, so an older state never overwrites a newer one
    save(state) {
      const snap = JSON.parse(JSON.stringify(state));
      chain = chain.then(async () => {
        if (mode !== 'locked') return;   // nothing touches storage in "not saved" mode, not even the date
        localStorage.setItem(K.locked, JSON.stringify(await seal(key, salt, snap)));
        localStorage.setItem(K.last, String(Date.now()));
      }).catch(e => console.error('save failed', e.name));
      return chain;
    },
  };
}

// Everything Sello keeps in this browser
export function wipe() {
  for (const k of Object.values(K)) { localStorage.removeItem(k); sessionStorage.removeItem(k); }
}
