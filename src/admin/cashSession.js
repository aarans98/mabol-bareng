/* The unlocked cash book. It stays in memory only; storage and data.json hold the encrypted copy. */
import { deriveKey, newSalt, open, seal } from '../domain/vault.js';
import { saveDraft, state } from '../state/store.js';

const session = { key: null, salt: '', stamp: '', entries: [] };
const stampOf = (league) => league.cashVault?.data || '';

/** False after locking, and when the league was reloaded or imported since unlocking. */
export const isUnlocked = () => Boolean(session.key) && session.stamp === stampOf(state.league);

export const cashEntries = () => (isUnlocked() ? session.entries : []);

export async function saveEntries(entries) {
  state.league.cashVault = await seal(session.key, session.salt, entries);
  delete state.league.cash;
  Object.assign(session, { entries, stamp: stampOf(state.league) });
  saveDraft();
}

/** Opens the cash book, or starts one with this passcode. Throws if the passcode is wrong. */
export async function unlock(passcode) {
  const vault = state.league.cashVault;
  const salt = vault?.salt || newSalt();
  const key = await deriveKey(passcode, salt);
  const entries = vault ? await open(key, vault) : state.league.cash || [];
  Object.assign(session, { key, salt, entries, stamp: stampOf(state.league) });
  /* a new cash book is saved at once, which also removes any unencrypted records */
  if (!vault) await saveEntries(entries);
}

export function lock() {
  Object.assign(session, { key: null, salt: '', stamp: '', entries: [] });
}

/** Both versions of the cash book, for the check made before publishing. */
export async function readBoth(published, next) {
  if (!session.key) return null;
  try {
    return [await open(session.key, published), next ? await open(session.key, next) : []];
  } catch {
    return null;
  }
}

/** Re-reads the cash book after newer data was loaded, using the passcode already entered. */
export async function refreshCash() {
  const vault = state.league.cashVault;
  if (!session.key || !vault || isUnlocked()) return;
  try {
    const entries = await open(session.key, vault);
    Object.assign(session, { entries, stamp: stampOf(state.league) });
  } catch {
    lock();
  }
}
