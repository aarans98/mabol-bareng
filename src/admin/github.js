/* Reads and writes data.json in the site's own repository.
   GitHub checks the token, so only people with write access can change what members see. */
import { SITE_REPOSITORY } from '../config/site.js';
import { keepsHistory } from '../domain/cash.js';
import { readBoth } from './cashSession.js';
import { readToken } from './token.js';
import { isValidLeague } from '../domain/validation.js';
import { state, storage } from '../state/store.js';
import { render } from '../state/renderer.js';
import { showToast } from '../ui/toast.js';

export const BASE_VERSION_KEY = 'liga-sehat-base-v2';

/** From config/site.js, or else from the site address https://OWNER.github.io/REPO/ */
export const REPOSITORY = (() => {
  if (SITE_REPOSITORY) return SITE_REPOSITORY;
  const host = window.location?.hostname || '';
  if (!host.endsWith('.github.io')) return null;
  const owner = host.split('.')[0];
  return { owner, repo: location.pathname.split('/')[1] || `${owner}.github.io` };
})();

export const session = { token: REPOSITORY ? readToken() : '', isBusy: false };

const encodeBase64 = (text) => {
  let binary = '';
  new TextEncoder().encode(text).forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
};
const decodeBase64 = (base64) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(base64.replace(/\s/g, '')), (char) => char.charCodeAt(0)),
  );

async function requestRepository(path, { method = 'GET', body, token = session.token } = {}) {
  const url = `https://api.github.com/repos/${REPOSITORY.owner}/${REPOSITORY.repo}${path}`;
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw Object.assign(new Error(response.status), { status: response.status });
  return response.json();
}

const requestDataFile = (method, body, token) =>
  requestRepository('/contents/data.json', { method, body, token });

/** Anyone can read a public repository, so signing in also needs permission to write. */
export async function checkWriteAccess(token) {
  const { permissions } = await requestRepository('', { token });
  if (!permissions?.push) throw Object.assign(new Error('read only'), { status: 403 });
}

export function explainError(error) {
  if (error.status === 'history') {
    return 'Published cash records cannot be removed or changed. Unlock Cash, or discard your changes.';
  }
  if (error.status === 401) return 'That token is wrong or expired.';
  if (error.status === 403 || error.status === 404) {
    return 'This token cannot write to the repository. Check its repository and Contents permission.';
  }
  if (error.status === 409) return 'Someone else published first.';
  return 'Could not reach GitHub. Check your connection.';
}

/** Takes the latest published data, unless this device has unpublished edits. */
export async function pullLatest(token = session.token) {
  const file = await requestDataFile('GET', null, token);
  const published = JSON.parse(decodeBase64(file.content));
  if (!isValidLeague(published)) throw new Error('bad data');
  const { view } = state;
  if (!view.hasUnpublishedChanges) {
    state.league = published;
    view.isDemo = false;
    view.dayIndex = -1;
    storage.set(BASE_VERSION_KEY, file.sha);
  } else if (
    !storage.get(BASE_VERSION_KEY) &&
    !published.players.length &&
    !published.days.length
  ) {
    storage.set(BASE_VERSION_KEY, file.sha);
  }
}

/** Published cash entries must all still be there, which can only be checked when unlocked. */
async function checkCashHistory(published, league) {
  const before = published.cashVault;
  if (!before || before.data === league.cashVault?.data) return;
  const books = await readBoth(before, league.cashVault);
  if (!books || !keepsHistory(...books)) {
    throw Object.assign(new Error('cash history'), { status: 'history' });
  }
}

/** Refuses to overwrite changes another admin published since this device last loaded. */
export async function publishLeague(league) {
  const current = await requestDataFile('GET');
  if (current.sha !== storage.get(BASE_VERSION_KEY)) return false;
  await checkCashHistory(JSON.parse(decodeBase64(current.content)), league);
  const result = await requestDataFile('PUT', {
    message: 'Update league data',
    content: encodeBase64(JSON.stringify(league)),
    sha: current.sha,
  });
  storage.set(BASE_VERSION_KEY, result.content.sha);
  return true;
}

export function refreshIfSignedIn() {
  if (session.token) {
    pullLatest()
      .then(render)
      .catch((error) => showToast(explainError(error)));
  }
}
