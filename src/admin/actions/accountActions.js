import { lock } from '../cashSession.js';
/* Sign in, sign out and publish. */
import { render } from '../../state/renderer.js';
import { STORAGE_KEY, state, storage } from '../../state/store.js';
import { confirmAction } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { checkWriteAccess, explainError, publishLeague, pullLatest, session } from '../github.js';
import { forgetToken, keepToken } from '../token.js';
import { inputValue, refuse } from './shared.js';

export const accountActions = {
  /* ----- account and publishing ----- */
  async signIn() {
    const token = inputValue('token').trim();
    if (!token) return refuse('Paste your token first');
    const isRemembered = Boolean(document.getElementById('remember')?.checked);
    session.isBusy = true;
    render();
    try {
      await checkWriteAccess(token);
      await pullLatest(token);
      session.token = token;
      keepToken(token, isRemembered);
      showToast('Signed in');
    } catch (error) {
      showToast(explainError(error));
    }
    session.isBusy = false;
    render();
  },

  signOut() {
    session.token = '';
    lock();
    state.view.isAdminPreview = false;
    forgetToken();
  },

  async publish() {
    if (!(await confirmAction('Your changes will be visible to all members.', 'Publish'))) return;
    session.isBusy = true;
    render();
    try {
      if (await publishLeague(state.league)) {
        storage.set(STORAGE_KEY, '');
        state.view.hasUnpublishedChanges = false;
        showToast('Published');
      } else {
        showToast('Someone else published first. Discard your changes to load theirs.');
      }
    } catch (error) {
      showToast(explainError(error));
    }
    session.isBusy = false;
    render();
  },
};
