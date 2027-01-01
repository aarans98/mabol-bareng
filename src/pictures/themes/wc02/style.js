/* WC02: the parts of a 2002 World Cup sticker card, with the league's own crest. */
import { drawCrest } from '../../assets.js';
import { WIDTH, drawText, polygon, drawBox, seededRandom, linearGradient } from '../../canvas.js';

export const NAVY = '#07070f';
export const BLUE = '#1230a8';
export const RED = '#d61f26';
export const ORANGE = '#ff6a1f';
export const GOLD = '#ffd23a';

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'condensed', weight: 900, ...options });

/** Brush strokes licking out to the right from a side strip. */
export function flames(ctx, { edge, top, bottom, reach }) {
  const random = seededRandom(2002);
  for (let y = top; y < bottom; y += 26) {
    const length = reach * (0.25 + random() * 0.75);
    const lick = [
      [edge - 30, y],
      [edge + length, y - 50 - random() * 40],
      [edge + length * 0.35, y + 8],
      [edge - 30, y + 44],
    ];
    polygon(ctx, lick, random() > 0.4 ? ORANGE : RED);
    const core = [
      [edge - 40, y + 14],
      [edge + length * 0.5, y - 22],
      [edge - 40, y + 40],
    ];
    polygon(ctx, core, NAVY);
  }
}

/** The dark strip down the left side, with its flames in the upper half. */
export function sideStrip(ctx, height, width, reach) {
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, width, height);
  flames(ctx, { edge: width, top: 160, bottom: height * 0.55, reach });
}

/** The blue tournament box: league crest, WC02, then the team's crest. */
export function badgeBox(ctx, x, y, team) {
  drawBox(ctx, x, y, 172, team ? 350 : 230, BLUE);
  drawCrest(ctx, 'program', x + 86, y + 78, 120);
  words(ctx, 'WC02', x + 86, y + 188, 62, { color: '#fff', maxWidth: 150 });
  words(ctx, 'LIGA SEHAT', x + 86, y + 218, 26, { color: '#fff', maxWidth: 150 });
  if (team) drawCrest(ctx, team, x + 86, y + 290, 100);
}

/** The red card of the set: colour bands, then a dark red sky. */
export function redCard(ctx, height) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, WIDTH, height, ['#5a0710', '#a3121c', '#3a040a']);
  ctx.fillRect(0, 0, WIDTH, height);
  ['#1f9e4a', GOLD, ORANGE].forEach((color, i) => {
    const shift = i * 90;
    const band = [
      [0, height - 520 + shift],
      [420 - shift, height],
      [360 - shift, height],
      [0, height - 450 + shift],
    ];
    polygon(ctx, band, color);
  });
}

/** The thin red card edge around a picture. */
export function redEdge(ctx, height) {
  ctx.strokeStyle = RED;
  ctx.lineWidth = 36;
  ctx.strokeRect(0, 0, WIDTH, height);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, WIDTH - 44, height - 44);
}

export function mark(ctx) {
  drawBox(ctx, 50, 60, 230, 90, BLUE, '#fff', 4);
  words(ctx, 'WC02', 165, 128, 68, { color: '#fff' });
  words(ctx, 'LIGA PROGRAM SEHAT', 310, 120, 44, { align: 'left', color: '#fff', maxWidth: 540 });
  drawCrest(ctx, 'program', 955, 108, 112);
}
