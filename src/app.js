/* Draws the current screen and the navigation bar. */
import { adminView } from './admin/adminView.js';
import { filterPlayerChips } from './admin/newMatchdayForm.js';
import { filterRoster } from './admin/playersPanel.js';
import { hasResults } from './domain/league.js';
import { showPreview } from './pictures/studio.js';
import { state } from './state/store.js';
import { matchView } from './views/matchView.js';
import { matchesView } from './views/matchesView.js';
import { playersView } from './views/playersView.js';
import { profileView } from './views/profileView.js';
import { statsView } from './views/statsView.js';
import { studioView } from './views/studioView.js';
import { syncTeamSheet } from './views/teamSheet.js';
import { tableView } from './views/tableView.js';

export const SCREENS = {
  matches: matchesView,
  match: matchView,
  table: tableView,
  stats: statsView,
  players: playersView,
  profile: profileView,
  studio: studioView,
  admin: adminView,
};
const NAV_TABS = [
  ['matches', 'Matches'],
  ['table', 'Table'],
  ['stats', 'Stats'],
  ['players', 'Players'],
];

/** Defaults to the latest matchday that has results. */
function ensureValidDay() {
  const { league, view } = state;
  if (view.dayIndex >= 0 && view.dayIndex < league.days.length) return;
  const latest = league.days.map(hasResults).lastIndexOf(true);
  view.dayIndex = latest < 0 ? league.days.length - 1 : latest;
}

function renderNav() {
  const { view } = state;
  /* sub-screens keep their parent tab highlighted */
  const parent = {
    match: 'matches',
    studio: view.pictureKind === 'player-stats' ? 'players' : 'matches',
    profile: 'players',
  }[view.screen];
  const showAdmin = view.screen === 'admin' || location.hash === '#admin';
  const tabs = showAdmin ? [...NAV_TABS, ['admin', 'Admin']] : NAV_TABS;
  document.getElementById('nav').innerHTML = tabs
    .map(
      ([key, label]) =>
        `<button data-tab="${key}" class="${(parent || view.screen) === key ? 'on' : ''}">${label}</button>`,
    )
    .join('');
}

function subtitle() {
  const { view } = state;
  if (view.isDemo) return 'Demo data, nothing is saved';
  return 'Season Jan to Nov, Kok Serius in December';
}

let shownScreen = '';

/** Plays the entry animation when the screen changes, not on every redraw. */
function animateScreenChange(app) {
  if (state.view.screen === shownScreen) return;
  shownScreen = state.view.screen;
  app.classList.remove('enter');
  void app.offsetWidth; /* restarts the animation */
  app.classList.add('enter');
}

export function renderApp() {
  ensureValidDay();
  const app = document.getElementById('app');
  app.innerHTML = SCREENS[state.view.screen]();
  animateScreenChange(app);
  if (state.view.screen === 'studio') showPreview();
  if (state.view.screen === 'admin') {
    filterPlayerChips();
    filterRoster();
  }
  syncTeamSheet();
  renderNav();
  document.getElementById('sub').textContent = subtitle();
}
