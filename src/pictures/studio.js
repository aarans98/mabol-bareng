/* Live preview, download and share of the current picture. */
import { state } from '../state/store.js';
import { saveFile } from '../ui/saveFile.js';
import { showToast } from '../ui/toast.js';
import { crestsReady, photo } from './assets.js';
import { paintPicture } from './paintPicture.js';
import { pictureSubjects } from './subjects.js';
import { FRAMES } from './frames.js';
import { STATS_DESIGNS } from './playerStatsPicture.js';
import { POSTERS } from './posters.js';

const WEB_FONTS = [
  '400 40px Anton',
  '400 40px Bangers',
  "400 40px 'Permanent Marker'",
  '900 40px Cinzel',
  "800 40px 'Plus Jakarta Sans'",
  "400 40px 'DotGothic16'",
  "400 40px 'Dela Gothic One'",
  "400 40px 'Titan One'",
  "700 40px 'Barlow Condensed'",
];
/* fonts come in parts per alphabet, so ask for Japanese as well as Latin */
const FONT_SAMPLE = 'Aa順サ';
const DOWNLOAD_SCALE = 2;
const THUMBNAIL = { width: 216, postHeight: 270, storyHeight: 384 };

export const isStats = () => state.view.pictureKind === 'player-stats';

/** The themes on offer for the current picture. */
export function designChoices() {
  if (isStats()) return STATS_DESIGNS;
  return POSTERS[state.view.pictureKind] || FRAMES;
}

/** One choice for all pictures, so a theme stays on when moving between them. */
export const currentDesign = () =>
  designChoices()[state.view.pictureDesign] ? state.view.pictureDesign : 'night';

function currentSubject() {
  const subjects = pictureSubjects(state.league, state.view);
  return subjects.find((subject) => subject.id === state.view.subjectId) || subjects[0];
}

const isStory = () => state.view.pictureSize === 'story';

function drawThumbnail(thumbnail, subject) {
  const full = document.createElement('canvas');
  paintPicture(full, subject, { design: thumbnail.dataset.thumb, isStory: isStory() });
  thumbnail.width = THUMBNAIL.width;
  thumbnail.height = isStory() ? THUMBNAIL.storyHeight : THUMBNAIL.postHeight;
  thumbnail.getContext('2d').drawImage(full, 0, 0, thumbnail.width, thumbnail.height);
}

export function drawPreview({ withThumbnails = true } = {}) {
  const subject = currentSubject();
  const canvas = document.getElementById('cv');
  if (!subject || !canvas) return;
  const { isFrameOnly } = state.view;
  paintPicture(canvas, subject, { design: currentDesign(), isStory: isStory(), isFrameOnly });
  const preview = document.getElementById('preview');
  preview.src = canvas.toDataURL('image/png');
  /* only a picture with a photo on it takes touch gestures, otherwise the page scrolls */
  preview.classList.toggle('has-photo', Boolean(photo.image) && !isFrameOnly);
  if (!withThumbnails) return;
  const thumbnails = document.querySelectorAll('[data-thumb]');
  thumbnails.forEach((thumbnail) => drawThumbnail(thumbnail, subject));
}

/** Draws now, then again once web fonts and crests have arrived. */
export function showPreview() {
  drawPreview();
  Promise.all([
    ...WEB_FONTS.map((font) => document.fonts?.load(font, FONT_SAMPLE)),
    crestsReady,
  ]).then(() => drawPreview());
}

/** JPG for a photo, PNG when only the see-through frame is wanted. */
function exportPicture(onReady) {
  const subject = currentSubject();
  if (!subject) return;
  const canvas = document.createElement('canvas');
  const isPng = Boolean(state.view.isFrameOnly);
  paintPicture(canvas, subject, {
    design: currentDesign(),
    isStory: isStory(),
    isFrameOnly: isPng,
    scale: DOWNLOAD_SCALE,
  });
  const filename = `program-sehat-${isStory() ? 'story' : 'post'}.${isPng ? 'png' : 'jpg'}`;
  canvas.toBlob(
    (blob) => (blob ? onReady(blob, filename) : showToast('Could not create the picture')),
    isPng ? 'image/png' : 'image/jpeg',
    0.95,
  );
}

export const downloadPicture = () => exportPicture(saveFile);

export function sharePicture() {
  exportPicture((blob, filename) => {
    const files = [new File([blob], filename, { type: blob.type })];
    if (navigator.canShare?.({ files })) navigator.share({ files }).catch(() => {});
    else showToast('Sharing is not available here. Use Download');
  });
}
