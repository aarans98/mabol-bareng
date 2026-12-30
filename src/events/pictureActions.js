/* Buttons of the picture maker. */
import { photo, resetPhotoPosition } from '../pictures/assets.js';
import { downloadPicture, drawPreview, sharePicture } from '../pictures/studio.js';
import { render } from '../state/renderer.js';
import { state } from '../state/store.js';
import { goTo } from './navigation.js';

function openStudio(button) {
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
}

/** Shows or hides one of a player's numbers on their picture. */
function toggleStat(button) {
  const hidden = state.view.hiddenStats || [];
  const key = button.dataset.value;
  state.view.hiddenStats = hidden.includes(key)
    ? hidden.filter((other) => other !== key)
    : [...hidden, key];
  render();
}

function resetPhoto() {
  resetPhotoPosition();
  drawPreview();
}

function toggleFrameOnly(button) {
  state.view.isFrameOnly = !state.view.isFrameOnly;
  button.textContent = state.view.isFrameOnly ? 'Show my photo' : 'Frame only';
  drawPreview();
}

export const pictureActions = {
  'open-studio': openStudio,
  'toggle-stat': toggleStat,
  'reset-photo': resetPhoto,
  'toggle-frame-only': toggleFrameOnly,
  'download-picture': downloadPicture,
  'share-picture': sharePicture,
};
