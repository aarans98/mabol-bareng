/* The photo frame screen. */
import { METRICS } from '../domain/metrics.js';
import { MAX_TRANSPARENCY, photo } from '../pictures/assets.js';
import { POSTERS } from '../pictures/posters.js';
import { currentDesign, designChoices, isStats } from '../pictures/studio.js';
import { PICTURE_KINDS, pictureSubjects } from '../pictures/subjects.js';
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import { chip } from '../ui/components.js';

function designPicker() {
  const options = Object.entries(designChoices()).map(
    ([key, design]) =>
      `<button data-set="pictureDesign" data-value="${key}" class="${currentDesign() === key ? 'on' : ''}"><canvas data-thumb="${key}"></canvas><span>${design.label}</span></button>`,
  );
  return `<b>Choose a theme</b><div class="strip">${options.join('')}</div>`;
}

/** Lets a player choose which of their numbers from that day appear on the poster. */
function statPicker(subjects) {
  const subject = subjects.find(({ id }) => id === state.view.subjectId) || subjects[0];
  if (!subject.badges) return '';
  if (!subject.badges.length) {
    return '<p class="mut">No goals, assists or clean sheets recorded that day.</p>';
  }
  const chips = subject.badges.map(
    ({ key, value, label, isShown }) =>
      `<button class="chip ${isShown ? 'on' : ''}" data-action="toggle-stat" data-value="${key}" aria-pressed="${isShown}">${value} ${label}</button>`,
  );
  return `<p><b>Show on my poster</b></p><div class="chips">${chips.join('')}</div>`;
}

const BACKGROUND_LABEL = 'Add a background photo (optional)';
const PHOTO_LABELS = {
  schedule: BACKGROUND_LABEL,
  squads: BACKGROUND_LABEL,
  summary: BACKGROUND_LABEL,
  standings: BACKGROUND_LABEL,
  ranking: BACKGROUND_LABEL,
  result: 'Add a match photo',
  'player-stats': 'Add the player photo',
};

function subjectPicker(subjects) {
  if (subjects.length <= 1) return '';
  const options = subjects.map(
    (subject) =>
      `<option value="${subject.id}" ${subject.id === state.view.subjectId ? 'selected' : ''}>${escapeHtml(subject.label)}</option>`,
  );
  return `<select id="who" aria-label="Who is on the frame">${options.join('')}</select>`;
}

function sizeChips() {
  const isStory = state.view.pictureSize === 'story';
  return `<div class="format">${chip('pictureSize', 'post', 'Instagram post 4:5', !isStory)}${chip('pictureSize', 'story', 'Instagram story 9:16', isStory)}</div>`;
}

/** A single match result is never faded. */
function transparencySlider(kind) {
  if (kind === 'result') return '';
  const what = POSTERS[kind] ? 'Background tint' : 'Frame';
  return `<p class="photo-only"><label for="transparency">${what} transparency</label><input type="range" id="transparency" min="0" max="${MAX_TRANSPARENCY}" step="0.02" value="${photo.transparency}" style="width:100%;padding:0"></p>`;
}

function photoControls(kind) {
  return `<label class="btn pri wide filebtn">${PHOTO_LABELS[kind] || 'Upload your photo'}<input type="file" id="photo" accept="image/*"></label>
  <p class="mut photo-hint">Drag to move your photo. Pinch or scroll to zoom. <button class="link" data-action="reset-photo">Reset</button></p>
  ${transparencySlider(kind)}`;
}

function editor(subjects, kind) {
  return `<section class="card pad">
  ${subjectPicker(subjects)}
  ${statPicker(subjects)}
  ${sizeChips()}
  <canvas id="cv" hidden></canvas><img id="preview" class="checker" alt="Your photo inside the frame" draggable="false">
  ${designPicker()}
  ${photoControls(kind)}
  <button class="btn pri wide" data-action="download-picture">Download picture</button>
  <p class="row"><button class="btn grow" data-action="share-picture">Share</button><button class="btn grow" data-action="toggle-frame-only">${state.view.isFrameOnly ? 'Show my photo' : 'Frame only'}</button></p><small>You can also press and hold the picture to save it.</small></section>`;
}

function emptyMessage(kind) {
  if (kind === 'motm') return 'No player of the match chosen yet for this matchday.';
  if (METRICS[kind]) return `No ${METRICS[kind].many.toLowerCase()} recorded for this matchday.`;
  if (kind === 'schedule') return 'No matches left to play on this matchday.';
  if (kind === 'squads') return 'Teams have not been drawn for this matchday.';
  return 'No results yet for this matchday.';
}

export function studioView() {
  const subjects = pictureSubjects(state.league, state.view);
  const kind = state.view.pictureKind || 'goals';
  const kinds = isStats()
    ? ''
    : Object.entries(PICTURE_KINDS)
        .map(([value, label]) => chip('pictureKind', value, label, value === kind))
        .join('');
  return `<div class="studio"><div class="chips"><button class="chip" data-action="back">‹ Back</button>${kinds}</div>
  ${subjects.length ? editor(subjects, kind) : `<section class="card pad">${emptyMessage(kind)}</section>`}</div>`;
}
