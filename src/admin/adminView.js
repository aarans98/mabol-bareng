/* Sign-in screen and the three admin tabs. */
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import { cashPanel } from './cashPanel.js';
import { adminButton } from './components.js';
import { REPOSITORY, session } from './github.js';
import { matchdayPanel } from './matchdayPanel.js';
import { playersPanel } from './playersPanel.js';
import { publishPanel } from './publishPanel.js';

const PANELS = {
  matchday: ['Matchday', matchdayPanel],
  players: ['Players', playersPanel],
  cash: ['Cash', cashPanel],
  publish: ['Publish', publishPanel],
};

function signInView() {
  const form = REPOSITORY
    ? `<p><label for="token">GitHub access token</label><input type="password" id="token" autocomplete="off" placeholder="github_pat_…" style="width:100%"></p>
  <p><label><input type="checkbox" id="remember"> Keep me signed in on this device</label></p>
  <button class="btn pri wide" data-admin="signIn">${session.isBusy ? 'Checking…' : 'Sign in'}</button>
  <details><summary>How do I get a token?</summary><p><b>Repository owner:</b> GitHub, Settings, Developer settings, Fine-grained tokens. Repository access: only this repository. Permissions: Contents, read and write.</p><p><b>Other admins:</b> the owner adds you as a collaborator, then you create a classic token with the <code>public_repo</code> scope (<code>repo</code> if the repository is private). Fine-grained tokens do not work for collaborators.</p><p>Always set an expiry date.</p></details>
  <p><small>Use your own phone. Without the tick, you are signed out when the tab closes.</small></p>`
    : '<button class="btn pri wide" data-admin="startPreview">Explore the admin panel</button><p><small>Nothing you change here is published. No token needed.</small></p>';
  const site = REPOSITORY
    ? escapeHtml(`${REPOSITORY.owner} / ${REPOSITORY.repo}`)
    : 'Preview: publishing works on your live site';
  return `<section class="card login"><div class="hero"><div><h2>Admin sign in</h2><small>${site}</small></div></div>
  <div class="pad">${form}</div></section>`;
}

export function adminView() {
  if (!session.token && !state.view.isAdminPreview) return signInView();
  const activeTab = state.view.adminTab || 'matchday';
  const tabs = Object.entries(PANELS).map(([key, [label]]) =>
    adminButton('selectTab', key, label, key === activeTab, ''),
  );
  const [, panel] = PANELS[activeTab];
  const isDirty = state.view.hasUnpublishedChanges;
  return `<div class="admin"><div class="status ${isDirty ? 'dirty' : ''}"><span>${isDirty ? '● Unpublished changes' : '✓ Up to date'}</span><small>${session.token ? 'Signed in' : 'Preview mode'}</small></div>
  <div class="seg">${tabs.join('')}</div>${panel()}</div>`;
}
