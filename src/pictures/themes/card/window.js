/* The upper part of the card: the player's photo, or the artwork until one is added. */
import { drawPhotoIn, photo } from '../../assets.js';
import { WIDTH, linearGradient } from '../../canvas.js';
import { fullArt, ribbon, words } from './art.js';
import { LEFT, RIGHT } from './shield.js';

/* how far above the card's foot the name plate starts */
const PLATE = 370;

function silhouette(ctx, top, bottom) {
  const middle = (top + bottom) / 2;
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.beginPath();
  ctx.arc(600, middle - 120, 105, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(600, bottom, 240, bottom - middle + 10, 0, Math.PI, 0);
  ctx.fill();
  words(ctx, 'UPLOAD YOUR PHOTO', 600, middle + 130, 34, { letterSpacing: 5 });
}

function placeholder(ctx, palette, { top, bottom }) {
  ctx.fillStyle = linearGradient(ctx, LEFT, top, RIGHT, bottom, palette.card);
  ctx.fillRect(0, top - 40, WIDTH, bottom - top + 40);
  ctx.save();
  ctx.translate(0, top - 170);
  fullArt(ctx, palette);
  ctx.restore();
  silhouette(ctx, top, bottom - PLATE);
}

/** A flattened ribbon across the foot of the photo, so the artwork still shows. */
function ribbonBand(ctx, palette, y) {
  ctx.save();
  ctx.translate(0, y);
  ctx.scale(1, 0.4);
  ctx.translate(0, -520);
  ribbon(ctx, palette, 44);
  ribbon(ctx, palette, 8, 130);
  ctx.restore();
}

/** Call inside a clip to the card's outline. `isOpen` leaves it see-through. */
export function paintWindow(ctx, palette, box, isOpen) {
  const { top, bottom } = box;
  const foot = bottom - PLATE;
  if (!isOpen && !photo.image) placeholder(ctx, palette, box);
  if (!isOpen && photo.image) {
    const area = { x: LEFT, y: top - 30, width: RIGHT - LEFT, height: foot - top + 30 };
    drawPhotoIn(ctx, area);
  }
  const fade = [`rgba(${palette.plate},0)`, `rgb(${palette.plate})`];
  ctx.fillStyle = linearGradient(ctx, 0, foot - 150, 0, foot, fade);
  ctx.fillRect(0, foot - 150, WIDTH, 150);
  ctx.fillStyle = `rgb(${palette.plate})`;
  ctx.fillRect(0, foot - 1, WIDTH, bottom - foot + 40);
  if (photo.image || isOpen) ribbonBand(ctx, palette, foot - 80);
}
