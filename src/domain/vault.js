/* Encrypts the cash book with the admins' passcode (PBKDF2 and AES-GCM), because data.json is public. */
const ITERATIONS = 600000;

const toBase64 = (bytes) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

export const newSalt = () => toBase64(crypto.getRandomValues(new Uint8Array(16)));

export async function deriveKey(passcode, salt) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromBase64(salt), iterations: ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function seal(key, salt, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { salt, iv: toBase64(iv), data: toBase64(new Uint8Array(data)) };
}

/** Throws when the passcode is wrong or the data was tampered with. */
export async function open(key, vault) {
  const bytes = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(vault.iv) },
    key,
    fromBase64(vault.data),
  );
  return JSON.parse(new TextDecoder().decode(bytes));
}
