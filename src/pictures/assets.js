/* The photo the user picked (it never leaves the browser) and the team crests. */
import { findEmblem } from '../config/emblems.js';
import { TEAMS, crestPath } from '../config/teams.js';
import { describeTeam } from '../domain/teams.js';
import { state } from '../state/store.js';
import { EMBLEM_BOX, SHIELD, SHIELD_SIZE, shade } from '../ui/crestArt.js';
import { WIDTH } from './canvas.js';

/* transparency is how much of the frame lets the photo show through, 0 to MAX_TRANSPARENCY */
export const photo = { image: null, zoom: 1, offsetX: 0, offsetY: 0, transparency: 0 };
export const MAX_TRANSPARENCY = 0.8;
const MAX_ZOOM = 4;

export function zoomPhoto(factor) {
  photo.zoom = Math.max(1, Math.min(MAX_ZOOM, photo.zoom * factor));
}

export function resetPhotoPosition() {
  Object.assign(photo, { zoom: 1, offsetX: 0, offsetY: 0 });
}

/** Fills a box with the photo, honouring zoom and drag. */
export function drawPhotoIn(ctx, box) {
  const { image, zoom, offsetX, offsetY } = photo;
  const scale = Math.max(box.width / image.width, box.height / image.height) * zoom;
  const width = image.width * scale;
  const tall = image.height * scale;
  ctx.drawImage(
    image,
    box.x + (box.width - width) / 2 + (offsetX * (width - box.width)) / 2,
    box.y + (box.height - tall) / 2 + (offsetY * (tall - box.height)) / 2,
    width,
    tall,
  );
}

export function drawCoverPhoto(ctx, height) {
  drawPhotoIn(ctx, { x: 0, y: 0, width: WIDTH, height });
}

const crests = Object.fromEntries(
  ['program', ...TEAMS].map((key) => {
    const image = new Image();
    image.src = crestPath(key);
    return [key, image];
  }),
);

/** Resolves once every crest has loaded (or failed), so pictures can be redrawn. */
export const crestsReady = Promise.all(
  Object.values(crests).map((image) => image.decode().catch(() => {})),
);

/** The same animal shield as on screen, drawn on the canvas. */
function drawShield(ctx, id, x, y, height) {
  const { accent, emblem } = describeTeam(state.league, id);
  const scale = height / SHIELD_SIZE.height;
  const { x: left, y: top, size } = EMBLEM_BOX;
  ctx.save();
  ctx.translate(x - (SHIELD_SIZE.width / 2) * scale, y - height / 2);
  ctx.scale(scale, scale);
  const fill = ctx.createLinearGradient(0, 0, 0, SHIELD_SIZE.height);
  fill.addColorStop(0, accent);
  fill.addColorStop(1, shade(accent));
  const outline = new Path2D(SHIELD);
  ctx.fillStyle = fill;
  ctx.fill(outline);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 8;
  ctx.stroke(outline);
  for (const [offset, color] of [
    [4, shade(accent)],
    [0, '#fff'],
  ]) {
    ctx.save();
    ctx.translate(left + offset, top + offset);
    ctx.scale(size / 512, size / 512);
    ctx.fillStyle = color;
    for (const d of findEmblem(emblem).paths) ctx.fill(new Path2D(d));
    ctx.restore();
  }
  ctx.restore();
}

export function drawCrest(ctx, key, centerX, centerY, height) {
  const image = crests[key];
  if (!image) return drawShield(ctx, key, centerX, centerY, height);
  if (!image.complete || !image.naturalWidth) return;
  const width = (height * image.naturalWidth) / image.naturalHeight;
  ctx.drawImage(image, centerX - width / 2, centerY - height / 2, width, height);
}
