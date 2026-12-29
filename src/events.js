/* All user input, handled by delegation so redrawn HTML needs no new listeners. */
import { enablePhotoGestures } from './pictures/gestures.js';
import { guessEmblem } from './config/emblems.js';
import { CUSTOM_COLORS } from './domain/teams.js';
import { shieldSvg } from './ui/crestArt.js';
import { adminActions } from './admin/adminActions.js';
import { refreshIfSignedIn } from './admin/github.js';
import { defaultTeamNames, filterPlayerChips } from './admin/matchdayPanel.js';
import { filterRoster } from './admin/playersPanel.js';
import { createSampleLeague } from './domain/sampleData.js';
import { isValidLeague } from './domain/validation.js';
import { downloadReport } from './export/downloadReport.js';
import { photo, resetPhotoPosition } from './pictures/assets.js';
import { downloadPicture, drawPreview, sharePicture } from './pictures/studio.js';
import { render } from './state/renderer.js';
import { STORAGE_KEY, loadLeague, resetView, saveDraft, state, storage } from './state/store.js';
import { saveFile } from './ui/saveFile.js';
import { confirmAction } from './ui/confirm.js';
import { showToast } from './ui/toast.js';
import { syncTeamSheet } from './views/teamSheet.js';

function goTo(screen, changes = {}) {
  Object.assign(state.view, { screen, ...changes });
  render();
  scrollTo(0, 0);
}

function selectDay(dayIndex) {
  Object.assign(state.view, {
    dayIndex,
    adminMatchIndex: 0,
    isCalendarOpen: false,
    expandedLists: {},
  });
  render();
}

/** Remembers the sheet, so coming back from a match or player opens it again. */
function openTeam(team) {
  const { screen, tableScope } = state.view;
  const scope = screen === 'table' && tableScope === 'month' ? 'month' : 'day';
  state.view.teamSheet = { team, scope, screen };
  syncTeamSheet();
}

function closeTeam() {
  state.view.teamSheet = null;
  syncTeamSheet();
}

/* ----- buttons with data-action ----- */
const actions = {
  'toggle-calendar'() {
    state.view.isCalendarOpen = !state.view.isCalendarOpen;
    state.view.calendarYear = '';
    render();
  },
  'previous-day': () => selectDay(state.view.dayIndex - 1),
  'next-day': () => selectDay(state.view.dayIndex + 1),
  'toggle-list'(button) {
    const { list } = button.dataset;
    state.view.expandedLists[list] = !state.view.expandedLists[list];
    render();
  },
  'toggle-history'() {
    state.view.showFullHistory = !state.view.showFullHistory;
    render();
  },
  'open-studio'(button) {
    photo.image = null;
    photo.transparency = 0;
    resetPhotoPosition();
    goTo('studio', {
      pictureKind: button.dataset.kind,
      subjectId: button.dataset.subject || '',
      rankingSeason: state.view.screen === 'stats' ? state.view.statsSeason : 'all',
      studioFrom: state.view.screen,
      isFrameOnly: false,
    });
  },
  'toggle-stat'(button) {
    const hidden = state.view.hiddenStats || [];
    const key = button.dataset.value;
    state.view.hiddenStats = hidden.includes(key)
      ? hidden.filter((other) => other !== key)
      : [...hidden, key];
    render();
  },
  'reset-photo'() {
    resetPhotoPosition();
    drawPreview();
  },
  'toggle-frame-only'(button) {
    state.view.isFrameOnly = !state.view.isFrameOnly;
    button.textContent = state.view.isFrameOnly ? 'Show my photo' : 'Frame only';
    drawPreview();
  },
  'download-picture': downloadPicture,
  'share-picture': sharePicture,
  demo() {
    state.league = createSampleLeague();
    state.view.isDemo = true;
    state.view.screen = 'matches';
    state.view.dayIndex = -1;
    render();
  },
  'close-team': closeTeam,
  back() {
    const { view } = state;
    if (view.screen === 'match') view.screen = view.matchOpenedFrom || 'matches';
    else if (view.screen === 'studio') {
      view.screen = view.studioFrom || 'matches';
    } else view.screen = view.returnScreen || 'matches';
    view.matchOpenedFrom = null;
    render();
  },
  async 'discard-changes'() {
    const message = 'Your unpublished changes on this device will be lost.';
    if (!(await confirmAction(message, 'Discard and load latest'))) return;
    storage.set(STORAGE_KEY, '');
    resetView({ screen: 'admin', isAdminPreview: state.view.isAdminPreview });
    loadLeague().then((league) => {
      state.league = league;
      render();
      refreshIfSignedIn();
    });
  },
  'copy-data'() {
    const json = JSON.stringify(state.league);
    navigator.clipboard
      .writeText(json)
      .then(() => showToast('Copied'))
      .catch(() => {
        const output = document.getElementById('out');
        output.hidden = false;
        output.value = json;
        output.select();
      });
  },
  'download-data'() {
    saveFile(new Blob([JSON.stringify(state.league)], { type: 'application/json' }), 'data.json');
  },
  'download-excel': downloadReport,
};

/* ----- buttons that change one view setting (data-set / data-value) ----- */
function changeSetting(button) {
  const { set: setting, value } = button.dataset;
  if (setting === 'dayIndex') return selectDay(Number(value));
  state.view[setting] = value;
  if (setting.endsWith('Design')) {
    /* redraw only the preview, so the design strip keeps its scroll position */
    for (const option of button.parentNode.querySelectorAll('button')) {
      option.classList.toggle('on', option === button);
    }
    return drawPreview();
  }
  if (setting === 'pictureKind') {
    state.view.subjectId = '';
    photo.offsetX = photo.offsetY = 0;
  }
  render();
}

function handleClick(event) {
  const adminButton = event.target.closest('[data-admin]');
  if (adminButton) {
    if (adminActions[adminButton.dataset.admin](adminButton.dataset.value) === true) saveDraft();
    return render();
  }

  const target = event.target.closest('button,[data-player],[data-team]');
  if (!target) return;
  const { tab, match, historyMatch, player, team, action, set } = target.dataset;

  if (target.id === 'adminlink') {
    if (location.hash !== '#admin') location.hash = 'admin';
    goTo('admin');
  } else if (tab) {
    goTo(tab, { teamSheet: null });
  } else if (match) {
    goTo('match', { matchIndex: Number(match), matchOpenedFrom: 'matches', teamSheet: null });
  } else if (set) {
    changeSetting(target);
  } else if (historyMatch) {
    const [dayIndex, matchIndex] = historyMatch.split(':').map(Number);
    goTo('match', { dayIndex, matchIndex, matchOpenedFrom: state.view.screen });
  } else if (player) {
    const { view } = state;
    goTo('profile', {
      returnScreen: view.screen === 'profile' ? view.returnScreen : view.screen,
      playerId: player,
      profileSeason: 'all',
      showFullHistory: false,
    });
  } else if (team) {
    openTeam(team);
  } else if (action) {
    actions[action](target);
  }
}

function loadPhoto(file) {
  const image = new Image();
  image.onload = () => {
    photo.image = image;
    drawPreview();
    URL.revokeObjectURL(image.src);
  };
  image.onerror = () => showToast('That photo could not be opened');
  image.src = URL.createObjectURL(file);
}

async function importLeague(file) {
  try {
    const league = JSON.parse(await file.text());
    if (!isValidLeague(league)) throw new Error('invalid');
    state.league = league;
    state.view.dayIndex = -1;
    saveDraft();
    showToast('Data imported');
  } catch {
    showToast('That file is not valid data');
  }
  render();
}

/** Updates one team row in place, so typing a name keeps its focus. */
function previewTeamIcon(index, field) {
  const row = field.closest('.team-row');
  const name = row.querySelector('.team-name').value;
  const emblem = state.view.tournamentIcons?.[index] || guessEmblem(name, index);
  row.querySelector('.team-icon').value = emblem;
  row.querySelector('.crest').outerHTML = shieldSvg({ accent: CUSTOM_COLORS[index], emblem });
}

function handleChange({ target }) {
  if (target.id === 'who') {
    state.view.subjectId = target.value;
    photo.image = null;
    resetPhotoPosition();
    render();
  } else if (target.id === 'photo' && target.files[0]) {
    loadPhoto(target.files[0]);
  } else if (target.id === 'file' && target.files[0]) {
    importLeague(target.files[0]);
  } else if (target.classList.contains('team-icon')) {
    const index = Number(target.dataset.index);
    state.view.tournamentIcons = [...(state.view.tournamentIcons || [])];
    state.view.tournamentIcons[index] = target.value;
    previewTeamIcon(index, target);
  } else if (target.id === 'day') {
    Object.assign(state.view, {
      dayIndex: Number(target.value),
      adminMatchIndex: 0,
      goalEntry: null,
      swapPlayerId: null,
      confirmKey: '',
    });
    render();
  }
}

export function bindEvents() {
  document.addEventListener('click', handleClick);
  /* iPhone Safari only shows :active styles when a touch listener exists */
  document.addEventListener('touchstart', () => {}, { passive: true });
  document.addEventListener('change', handleChange);
  document.addEventListener('input', ({ target }) => {
    if (target.id === 'transparency') {
      photo.transparency = Number(target.value);
      drawPreview({ withThumbnails: false });
    } else if (target.id === 'player-search') {
      state.view.playerSearch = target.value;
      filterPlayerChips();
    } else if (target.id === 'roster-search') {
      state.view.rosterSearch = target.value;
      filterRoster();
    } else if (target.id === 'tournament-title') {
      state.view.tournamentTitle = target.value;
    } else if (target.classList.contains('team-name')) {
      const names = [...(state.view.tournamentNames || defaultTeamNames())];
      names[Number(target.dataset.index)] = target.value;
      state.view.tournamentNames = names;
      previewTeamIcon(Number(target.dataset.index), target);
    } else if (target.id === 'date') {
      /* kept so a redraw does not clear the chosen date */
      state.view.newMatchdayDate = target.value;
    }
  });
  const sheet = document.getElementById('sheet');
  /* Escape key, or a tap on the dimmed area outside the sheet */
  sheet.addEventListener('cancel', () => (state.view.teamSheet = null));
  sheet.addEventListener('click', (event) => {
    if (event.target === sheet) closeTeam();
  });
  addEventListener('hashchange', () => {
    if (location.hash === '#admin') state.view.screen = 'admin';
    render();
  });
  enablePhotoGestures();
}
