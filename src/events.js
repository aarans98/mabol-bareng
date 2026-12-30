/* All user input, handled by delegation so redrawn HTML needs no new listeners.
   Taps are in ./events/clicks.js, form fields in ./events/fields.js. */
import { handleClick } from './events/clicks.js';
import { handleChange, handleInput } from './events/fields.js';
import { closeTeam } from './events/navigation.js';
import { enablePhotoGestures } from './pictures/gestures.js';
import { render } from './state/renderer.js';
import { state } from './state/store.js';

/** Escape key, or a tap on the dimmed area outside the sheet. */
function bindTeamSheet() {
  const sheet = document.getElementById('sheet');
  sheet.addEventListener('cancel', () => (state.view.teamSheet = null));
  sheet.addEventListener('click', (event) => {
    if (event.target === sheet) closeTeam();
  });
}

export function bindEvents() {
  document.addEventListener('click', handleClick);
  /* iPhone Safari only shows :active styles when a touch listener exists */
  document.addEventListener('touchstart', () => {}, { passive: true });
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  bindTeamSheet();
  addEventListener('hashchange', () => {
    if (location.hash === '#admin') state.view.screen = 'admin';
    render();
  });
  enablePhotoGestures();
}
