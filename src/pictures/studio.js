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
  "700 40px 'Barlow Condensed'",
];
const DOWNLOAD_SCALE = 2;
const THUMBNAIL = { width: 216, postHeight: 270, storyHeight: 384 };

export const isStats = () => state.view.pictureKind === 'player-stats';

/** The designs on offer for the current picture, and the view setting that remembers the choice. */
export function designChoices() {
  const kind = state.view.pictureKind;
  if (isStats()) return { designs: STATS_DESIGNS, setting: 'statsDesign', fallback: 'night' };
  if (!POSTERS[kind]) return { designs: FRAMES, setting: 'frameDesign', fallback: 'night' };
  return {
    designs: POSTERS[kind],
    setting: `${kind}Design`,
    fallback: Object.keys(POSTERS[kind])[0],
  };
}

export const currentDesign = () => {
  const { setting, fallback } = designChoices();
  return state.view[setting] || fallback;
};

function currentSubject() {
  const subjects = pictureSubjects(state.league, state.view);
  return subjects.find((subject) => subject.id === state.view.subjectId) || subjects[0];
}

const isStory = () => state.view.pictureSize === 'story';

export function drawPreview({ withThumbnails = true } = {}) {
  const subject = currentSubject();
  const canvas = document.getElementById('cv');
  if (!subject || !canvas) return;
  paintPicture(canvas, subject, {
    design: currentDesign(),
    isStory: isStory(),
    isFrameOnly: state.view.isFrameOnly,
  });
  const preview = document.getElementById('preview');
  preview.src = canvas.toDataURL('image/png');
  /* only a picture with a photo on it takes touch gestures, otherwise the page scrolls */
  preview.classList.toggle('has-photo', Boolean(photo.image) && !state.view.isFrameOnly);
  if (!withThumbnails) return;

  for (const thumbnail of document.querySelectorAll('[data-thumb]')) {
    const full = document.createElement('canvas');
    paintPicture(full, subject, { design: thumbnail.dataset.thumb, isStory: isStory() });
    thumbnail.width = THUMBNAIL.width;
    thumbnail.height = isStory() ? THUMBNAIL.storyHeight : THUMBNAIL.postHeight;
    thumbnail.getContext('2d').drawImage(full, 0, 0, thumbnail.width, thumbnail.height);
  }
}

/** Draws now, then again once web fonts and crests have arrived. */
export function showPreview() {
  drawPreview();
  Promise.all([...WEB_FONTS.map((font) => document.fonts?.load(font)), crestsReady]).then(() =>
    drawPreview(),
  );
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
