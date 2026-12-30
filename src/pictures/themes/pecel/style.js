/* Pecel Lele: the hand-painted banner of a street food stall. */
import { drawCrest } from '../../assets.js';
import { WIDTH, drawText, linearGradient, polygon, drawBox } from '../../canvas.js';

export const LIME = '#a8ff1f';
export const INK = '#14141a';
const BLUE = '#1747c9';
const PURPLE = '#8b2bb5';

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'banner', color: INK, ...options });

/** Big red-to-yellow lettering with a white then black edge, like the stall's name. */
export function lettering(ctx, value, x, y, size, maxWidth = 940) {
  const fill = linearGradient(ctx, 0, y - size, 0, y, ['#ffd21f', '#ff7a12', '#e31b14']);
  const edge = (stroke, strokeWidth) =>
    words(ctx, value, x, y, size, { color: fill, stroke, strokeWidth, maxWidth });
  edge(INK, size * 0.26);
  edge('#fff', size * 0.12);
}

export const blueWords = (ctx, value, x, y, size, maxWidth = 900) =>
  words(ctx, value, x, y, size, { color: BLUE, stroke: '#fff', strokeWidth: 10, maxWidth });

/** The purple strip that carries the owner's name. */
export function nameTag(ctx, label, y) {
  drawBox(ctx, 270, y - 40, 540, 58, PURPLE, '#fff', 4);
  words(ctx, label, 540, y + 2, 30, { color: '#fff', maxWidth: 510 });
}

function sunset(ctx, x, y) {
  const sun = linearGradient(ctx, 0, y - 230, 0, y, ['#ffb21f', '#f0451c']);
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(x, y, 230, Math.PI, 0);
  ctx.fill();
}

/** One painted bamboo stalk with its leaves. */
function bamboo(ctx, x, height) {
  for (let y = 40; y < height - 40; y += 150) {
    ctx.fillStyle = linearGradient(ctx, x, 0, x + 30, 0, ['#0c7d73', '#38c4a4']);
    ctx.fillRect(x, y, 30, 142);
    const tip = x < WIDTH / 2 ? 90 : -60;
    const leaf = [
      [x + 15, y],
      [x + tip, y + 18],
      [x + 15, y + 34],
    ];
    polygon(ctx, leaf, '#1f9a52');
  }
}

function grass(ctx, height) {
  for (let x = 30; x < WIDTH - 30; x += 46) {
    const blade = [
      [x, height - 28],
      [x + 16, height - 62 - (x % 5) * 5],
      [x + 46, height - 28],
    ];
    polygon(ctx, blade, x % 3 ? '#2f9e34' : '#57c13d');
  }
}

/** The whole cloth: white middle, painted scenery and the neon hem. */
export function cloth(ctx, height) {
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(0, 0, WIDTH, height);
  sunset(ctx, 130, height - 28);
  sunset(ctx, WIDTH - 130, height - 28);
  bamboo(ctx, 40, height);
  bamboo(ctx, WIDTH - 70, height);
  grass(ctx, height);
  hem(ctx, height);
}

export function hem(ctx, height) {
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 56;
  ctx.strokeRect(0, 0, WIDTH, height);
}

export function mark(ctx) {
  blueWords(ctx, 'LIGA PROGRAM SEHAT', 470, 134, 46, 720);
  drawCrest(ctx, 'program', 930, 122, 130);
}
