/* The WE look: the grey menus of an early-2000s console football game. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { WIDTH, drawText, linearGradient, roundRect } from '../canvas.js';

export const COLORS = { dark: '#262a33', ink: '#16181d', line: '#70747d', gold: '#e6c24a' };
export const LEFT = 24;
export const AREA = WIDTH - 2 * LEFT;
export const HEADER_FOOT = 140;

const SHORT_FORMS = /g\+a|\bcs\b/gi;
const ROW = ['#e4e5e8', '#bfc2c8'];
const CHOSEN = ['#cfe4ff', '#7fa9e6'];

/** Menu text, dark unless a colour is given. */
export const text = (ctx, value, x, y, size, options) =>
  drawText(ctx, value, x, y, size, { font: 'menu', color: COLORS.ink, ...options });

/** "PLAYER OF THE MATCH" as a menu title: "Player of the match". */
export const sentence = (value) =>
  (value.charAt(0) + value.slice(1).toLowerCase()).replace(SHORT_FORMS, (word) =>
    word.toUpperCase(),
  );

const gradient = (ctx, top, tall, colors) => linearGradient(ctx, 0, top, 0, top + tall, colors);

/** Slate background, or the user's photo dimmed. */
export function backdrop(ctx, height) {
  ctx.fillStyle = gradient(ctx, 0, height, ['#232733', '#3c4663', '#1b2030']);
  ctx.fillRect(0, 0, WIDTH, height);
  if (!photo.image) return;
  drawCoverPhoto(ctx, height);
  ctx.fillStyle = `rgba(20,24,40,${0.6 * (1 - photo.transparency)})`;
  ctx.fillRect(0, 0, WIDTH, height);
}

/** Metal bar: the screen's title on the left, the league in the top right corner. */
export function header(ctx, title) {
  ctx.fillStyle = gradient(ctx, 0, HEADER_FOOT, ['#8b8f98', '#4a4e57', '#2c2f36']);
  ctx.fillRect(0, 0, WIDTH, HEADER_FOOT);
  ctx.fillStyle = '#c9ccd4';
  ctx.fillRect(0, HEADER_FOOT, WIDTH, 4);
  const white = { color: '#fff', stroke: '#000', strokeWidth: 6, weight: 700 };
  text(ctx, title, 32, 88, 46, { ...white, align: 'left', maxWidth: 530 });
  text(ctx, 'Liga Program Sehat', 935, 82, 28, { ...white, align: 'right', maxWidth: 340 });
  drawCrest(ctx, 'program', 1003, 70, 112);
}

/** The blue-grey strip under the header. */
export function subtitle(ctx, value) {
  const top = HEADER_FOOT + 4;
  ctx.fillStyle = gradient(ctx, top, 72, ['#7d8bb8', '#48557f']);
  ctx.fillRect(0, top, WIDTH, 72);
  text(ctx, value, WIDTH / 2, top + 48, 34, { color: '#fff', weight: 700, maxWidth: 1000 });
}

/** A dark caption bar above a list. */
export function caption(ctx, x, y, width, tall = 60) {
  ctx.fillStyle = COLORS.dark;
  ctx.fillRect(x, y, width, tall);
}

/** One grey list row; the chosen one turns blue. */
export function row(ctx, x, y, width, tall, isChosen) {
  ctx.fillStyle = gradient(ctx, y, tall, isChosen ? CHOSEN : ROW);
  ctx.fillRect(x, y, width, tall);
  ctx.fillStyle = COLORS.line;
  ctx.fillRect(x, y + tall - 4, width, 4);
}

/** The help bar along the foot, with its little yellow button. */
export function footer(ctx, value, height, safeBottom) {
  const top = height - safeBottom - 104;
  roundRect(ctx, LEFT, top, AREA, 80, 8, 'rgba(10,12,18,.9)', '#888e9b', 4);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.strokeRect(LEFT + 28, top + 26, 28, 28);
  text(ctx, value, LEFT + 80, top + 51, 30, { color: '#fff', align: 'left', maxWidth: 930 });
}
