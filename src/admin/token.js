/* Where the GitHub token lives. By default only in this browser tab; on the device only if asked,
   because every GitHub Pages site of one account shares the same browser storage. */
import { storage } from '../state/store.js';

const TOKEN_KEY = 'liga-sehat-token';

function tabStorage(write) {
  try {
    return write(sessionStorage);
  } catch {
    return '';
  }
}

export const readToken = () =>
  tabStorage((tab) => tab.getItem(TOKEN_KEY)) || storage.get(TOKEN_KEY);

export function forgetToken() {
  tabStorage((tab) => tab.removeItem(TOKEN_KEY));
  storage.set(TOKEN_KEY, '');
}

export function keepToken(token, isRemembered) {
  forgetToken();
  if (isRemembered) storage.set(TOKEN_KEY, token);
  else tabStorage((tab) => tab.setItem(TOKEN_KEY, token));
}
