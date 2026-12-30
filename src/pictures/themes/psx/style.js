/* WE PSX: the colours and boxes of a late-90s console football menu. */
import { drawCrest } from '../../assets.js';
import { WIDTH, drawText, linearGradient, polygon, drawBox } from '../../canvas.js';

export const YELLOW = '#ffd83b';
export const EDGE = '#4d5f8c';
/* chip colours, as positions are coded in the old menus */
export const CHIP = { GK: '#6d7226', FP: '#1f5f5c' };

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'pixel', color: '#fff', ...options });

export function screen(ctx, height) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, ['#050a1c', '#14276b', '#060b22']);
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = 'rgba(255,255,255,.035)';
  for (let y = 0; y < height; y += 8) ctx.fillRect(0, y, WIDTH, 3);
}

/** The league's name on a white game-cover plate, crest beside it. */
export function mark(ctx) {
  drawBox(ctx, 60, 64, 660, 92, '#fff', '#000', 5);
  words(ctx, 'LIGA PROGRAM SEHAT', 390, 126, 48, { color: '#0a0d14', maxWidth: 610 });
  ctx.fillStyle = '#d4202a';
  ctx.fillRect(60, 162, 660, 12);
  drawCrest(ctx, 'program', 952, 120, 126);
}

/** The slanted steel-blue bar that carries a screen's title. */
export function titleBar(ctx, label, y) {
  const bar = [
    [0, y - 78],
    [WIDTH - 70, y - 78],
    [WIDTH - 10, y + 30],
    [0, y + 30],
  ];
  polygon(ctx, bar, linearGradient(ctx, 0, 0, WIDTH, 0, ['#0d4a52', '#8d97b4', '#2a3566']));
  const look = { align: 'left', maxWidth: 900, stroke: '#0a0d14', strokeWidth: 10 };
  words(ctx, label, 60, y + 4, 82, look);
}

/** A black menu box; `cursor` puts the yellow selection frame on it. */
export function box(ctx, x, y, width, height, fill = '#0a0d14', cursor = false) {
  drawBox(ctx, x, y, width, height, fill, cursor ? YELLOW : EDGE, cursor ? 6 : 3);
}
