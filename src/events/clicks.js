/* What a tap does, worked out from the data attributes on what was tapped. */
import { adminActions } from '../admin/adminActions.js';
import { photo } from '../pictures/assets.js';
import { drawPreview } from '../pictures/studio.js';
import { render } from '../state/renderer.js';
import { saveDraft, state } from '../state/store.js';
import { dataActions } from './dataActions.js';
import { goTo, openTeam, selectDay } from './navigation.js';
import { pictureActions } from './pictureActions.js';
import { screenActions } from './screenActions.js';

/* buttons with data-action */
const actions = { ...screenActions, ...pictureActions, ...dataActions };

/** Redraws only the preview, so the design strip keeps its scroll position. */
function chooseDesign(button) {
  for (const option of button.parentNode.querySelectorAll('button')) {
    option.classList.toggle('on', option === button);
  }
  drawPreview();
}

/** Buttons that change one view setting (data-set / data-value). */
function changeSetting(button) {
  const { set: setting, value } = button.dataset;
  if (setting === 'dayIndex') return selectDay(Number(value));
  state.view[setting] = value;
  if (setting.endsWith('Design')) return chooseDesign(button);
  if (setting === 'pictureKind') {
    state.view.subjectId = '';
    photo.offsetX = photo.offsetY = 0;
  }
  render();
}

function openAdmin() {
  if (location.hash !== '#admin') location.hash = 'admin';
  goTo('admin');
}

function openMatch(dayAndMatch) {
  const [dayIndex, matchIndex] = dayAndMatch.split(':').map(Number);
  goTo('match', { dayIndex, matchIndex, matchOpenedFrom: state.view.screen });
}

function openPlayer(playerId) {
  const { screen, returnScreen } = state.view;
  goTo('profile', {
    returnScreen: screen === 'profile' ? returnScreen : screen,
    playerId,
    profileSeason: 'all',
    showFullHistory: false,
  });
}

/* the first data attribute found on the tapped element decides, in this order */
const TAPS = [
  ['tab', (tab) => goTo(tab, { teamSheet: null })],
  [
    'match',
    (match) =>
      goTo('match', { matchIndex: Number(match), matchOpenedFrom: 'matches', teamSheet: null }),
  ],
  ['set', (_, target) => changeSetting(target)],
  ['historyMatch', openMatch],
  ['player', openPlayer],
  ['team', openTeam],
  ['action', (action, target) => actions[action](target)],
];

function runAdminButton({ dataset }) {
  if (adminActions[dataset.admin](dataset.value) === true) saveDraft();
  render();
}

export function handleClick(event) {
  const adminButton = event.target.closest('[data-admin]');
  if (adminButton) return runAdminButton(adminButton);

  const target = event.target.closest('button,[data-player],[data-team]');
  if (!target) return;
  if (target.id === 'adminlink') return openAdmin();
  const tap = TAPS.find(([key]) => target.dataset[key]);
  if (tap) tap[1](target.dataset[tap[0]], target);
}
