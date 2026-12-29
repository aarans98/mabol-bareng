/* Start-up: load the data, then draw. */
import { refreshIfSignedIn } from './admin/github.js';
import { SCREENS, renderApp } from './app.js';
import { bindEvents } from './events.js';
import { render, setRenderer } from './state/renderer.js';
import { loadLeague, state } from './state/store.js';

setRenderer(renderApp);
bindEvents();
/* keeps the current screen when the Claude preview reloads the page */
window.claude?.hot?.snapshot(() => state.view);

loadLeague().then((league) => {
  state.league = league;
  /* the chosen day is not restored: after an update it could point at an older matchday */
  const restored = { ...window.claude?.hot?.data };
  delete restored.dayIndex;
  Object.assign(state.view, restored);
  if (!SCREENS[state.view.screen]) state.view.screen = 'matches';
  if (location.hash === '#admin') state.view.screen = 'admin';
  render();
  refreshIfSignedIn();
});
