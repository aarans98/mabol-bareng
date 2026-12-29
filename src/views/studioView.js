/* The photo frame screen. */
import { MAX_TRANSPARENCY, photo } from '../pictures/assets.js';
import { FRAMES } from '../pictures/frames.js';
import { STATS_DESIGNS } from '../pictures/playerStatsPicture.js';
import { currentDesign, isStats } from '../pictures/studio.js';
import { PICTURE_KINDS, pictureSubjects } from '../pictures/subjects.js';
import { SUMMARY_DESIGNS } from '../pictures/summaryStyles.js';
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import { chip } from '../ui/components.js';

function designPicker() {
  const isSummary = state.view.pictureKind === 'summary';
  const designs = isSummary ? SUMMARY_DESIGNS : isStats() ? STATS_DESIGNS : FRAMES;
  const setting = isSummary ? 'summaryDesign' : isStats() ? 'statsDesign' : 'frameDesign';
  const options = Object.entries(designs).map(
    ([key, design]) =>
      `<button data-set="${setting}" data-value="${key}" class="${currentDesign() === key ? 'on' : ''}"><canvas data-thumb="${key}"></canvas><span>${design.label}</span></button>`,
  );
  return `<b>Choose a ${isStats() || isSummary ? 'design' : 'frame'}</b><div class="strip">${options.join('')}</div>`;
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

function editor(subjects, kind) {
  const { view } = state;
  const isStory = view.pictureSize === 'story';
  const options = subjects.map(
    (subject) =>
      `<option value="${subject.id}" ${subject.id === view.subjectId ? 'selected' : ''}>${escapeHtml(subject.label)}</option>`,
  );
  const picker =
    subjects.length > 1
      ? `<select id="who" aria-label="Who is on the frame">${options.join('')}</select>`
      : '';
  const photoLabel = {
    summary: 'Add a background photo (optional)',
    'player-stats': 'Add the player photo',
  }[kind];

  return `<section class="card pad">
  ${picker}
  ${statPicker(subjects)}
  <div class="format">${chip('pictureSize', 'post', 'Instagram post 4:5', !isStory)}${chip('pictureSize', 'story', 'Instagram story 9:16', isStory)}</div>
  <canvas id="cv" hidden></canvas><img id="preview" class="checker" alt="Your photo inside the frame" draggable="false">
  ${designPicker()}
  <label class="btn pri wide filebtn">${photoLabel || 'Upload your photo'}<input type="file" id="photo" accept="image/*"></label>
  <p class="mut photo-hint">Drag to move your photo. Pinch or scroll to zoom. <button class="link" data-action="reset-photo">Reset</button></p>
  <p class="photo-only"><label for="transparency">${kind === 'summary' ? 'Background tint' : 'Frame'} transparency</label><input type="range" id="transparency" min="0" max="${MAX_TRANSPARENCY}" step="0.02" value="${photo.transparency}" style="width:100%;padding:0"></p>
  <button class="btn pri wide" data-action="download-picture">Download picture</button>
  <p class="row"><button class="btn grow" data-action="share-picture">Share</button><button class="btn grow" data-action="toggle-frame-only">${view.isFrameOnly ? 'Show my photo' : 'Frame only'}</button></p><small>You can also press and hold the picture to save it.</small></section>`;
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
  ${subjects.length ? editor(subjects, kind) : `<section class="card pad">${kind === 'motm' ? 'No player of the match chosen yet for this matchday.' : 'No results yet for this matchday.'}</section>`}</div>`;
}
