/* What happens while the user types in, or picks from, a form field. */
import { defaultTeamNames, filterPlayerChips } from '../admin/newMatchdayForm.js';
import { filterRoster } from '../admin/playersPanel.js';
import { guessEmblem } from '../config/emblems.js';
import { CUSTOM_COLORS } from '../domain/teams.js';
import { isValidLeague } from '../domain/validation.js';
import { photo, resetPhotoPosition } from '../pictures/assets.js';
import { drawPreview } from '../pictures/studio.js';
import { render } from '../state/renderer.js';
import { saveDraft, state } from '../state/store.js';
import { shieldSvg } from '../ui/crestArt.js';
import { showToast } from '../ui/toast.js';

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

function chooseSubject({ value }) {
  state.view.subjectId = value;
  photo.image = null;
  resetPhotoPosition();
  render();
}

function chooseTeamIcon(select) {
  const index = Number(select.dataset.index);
  state.view.tournamentIcons = [...(state.view.tournamentIcons || [])];
  state.view.tournamentIcons[index] = select.value;
  previewTeamIcon(index, select);
}

function chooseDay({ value }) {
  Object.assign(state.view, {
    dayIndex: Number(value),
    adminMatchIndex: 0,
    goalEntry: null,
    swapPlayerId: null,
    confirmKey: '',
  });
  render();
}

export function handleChange({ target }) {
  if (target.id === 'who') chooseSubject(target);
  else if (target.id === 'photo' && target.files[0]) loadPhoto(target.files[0]);
  else if (target.id === 'file' && target.files[0]) importLeague(target.files[0]);
  else if (target.classList.contains('team-icon')) chooseTeamIcon(target);
  else if (target.id === 'day') chooseDay(target);
}

function renameTeam(field) {
  const index = Number(field.dataset.index);
  const names = [...(state.view.tournamentNames || defaultTeamNames())];
  names[index] = field.value;
  state.view.tournamentNames = names;
  previewTeamIcon(index, field);
}

/* one handler for each field that reacts while typing, by element id */
const TYPING = {
  transparency({ value }) {
    photo.transparency = Number(value);
    drawPreview({ withThumbnails: false });
  },
  'player-search'({ value }) {
    state.view.playerSearch = value;
    filterPlayerChips();
  },
  'roster-search'({ value }) {
    state.view.rosterSearch = value;
    filterRoster();
  },
  'tournament-title'({ value }) {
    state.view.tournamentTitle = value;
  },
  /* kept so a redraw does not clear the chosen date */
  date({ value }) {
    state.view.newMatchdayDate = value;
  },
};

export function handleInput({ target }) {
  if (target.classList.contains('team-name')) return renameTeam(target);
  if (Object.hasOwn(TYPING, target.id)) TYPING[target.id](target);
}
