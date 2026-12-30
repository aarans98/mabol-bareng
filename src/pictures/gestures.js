/* Move and zoom the photo directly on the preview: drag with one finger or the mouse,
   pinch with two fingers, or use the scroll wheel. */
import { photo, zoomPhoto } from './assets.js';
import { drawPreview } from './studio.js';

const isPhotoPreview = (target) =>
  target.id === 'preview' && target.classList.contains('has-photo');
const clamp = (value) => Math.max(-1, Math.min(1, value));

const distance = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);

let isDrawPending = false;
/** At most one quick redraw per screen frame while a gesture is moving. */
function redrawSoon() {
  if (isDrawPending) return;
  isDrawPending = true;
  requestAnimationFrame(() => {
    isDrawPending = false;
    drawPreview({ withThumbnails: false });
  });
}

/* the fingers now touching the preview, by pointer id */
const fingers = new Map();
let hasMoved = false;

function press(event) {
  if (!isPhotoPreview(event.target)) return;
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
}

/** One finger moves the photo, two fingers zoom it. */
function move(event) {
  const finger = fingers.get(event.pointerId);
  const preview = document.getElementById('preview');
  if (!finger || !preview) return;
  const spreadBefore = fingers.size === 2 ? distance([...fingers.values()]) : 0;
  const moved = { x: event.clientX - finger.x, y: event.clientY - finger.y };
  Object.assign(finger, { x: event.clientX, y: event.clientY });
  if (spreadBefore) {
    zoomPhoto(distance([...fingers.values()]) / spreadBefore);
  } else {
    photo.offsetX = clamp(photo.offsetX + (moved.x / preview.clientWidth) * 3);
    photo.offsetY = clamp(photo.offsetY + (moved.y / preview.clientWidth) * 3);
  }
  hasMoved = true;
  redrawSoon();
}

function lift(event) {
  if (!fingers.delete(event.pointerId) || fingers.size || !hasMoved) return;
  hasMoved = false;
  drawPreview();
}

let settle;
/** The scroll wheel zooms; the full redraw waits until scrolling stops. */
function wheel(event) {
  if (!isPhotoPreview(event.target)) return;
  event.preventDefault();
  zoomPhoto(Math.exp(-event.deltaY * 0.0015));
  redrawSoon();
  clearTimeout(settle);
  settle = setTimeout(drawPreview, 250);
}

export function enablePhotoGestures() {
  document.addEventListener('pointerdown', press);
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointercancel', lift);
  document.addEventListener('wheel', wheel, { passive: false });
}
