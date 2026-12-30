/* The PL theme's colours and the shapes every PL picture shares. */
import { drawCrest } from '../../assets.js';
import { WIDTH, drawText, linearGradient, polygon, drawBox } from '../../canvas.js';

export const PURPLE = '#2d0b3a';
export const LINE = '#8ee08e';

export const lime = (ctx, from, to) =>
  linearGradient(ctx, from, 0, to, 0, ['#d9ff4f', '#7dfa86', '#6ff0ee']);

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'rounded', weight: 800, color: PURPLE, ...options });

/** Off-white paper with pale slanted shapes. */
export function paper(ctx, height) {
  ctx.fillStyle = '#fbfbfd';
  ctx.fillRect(0, 0, WIDTH, height);
  for (const top of [0.08, 0.52]) {
    const y = height * top;
    const shape = [
      [0, y],
      [WIDTH, y + 330],
      [WIDTH, y + 560],
      [0, y + 170],
    ];
    polygon(ctx, shape, '#f0eef5');
  }
}

/** The gradient tab along the foot. */
export function foot(ctx, height) {
  drawBox(ctx, 80, height - 56, WIDTH - 160, 80, lime(ctx, 80, WIDTH - 80));
}

/** The gradient tab along the head, with the league badge sitting on its edge. */
export function crown(ctx) {
  drawBox(ctx, 80, -24, WIDTH - 160, 108, lime(ctx, 80, WIDTH - 80));
  drawCrest(ctx, 'program', WIDTH / 2, 98, 122);
}

/** A two-tone badge: `label` on the gradient, then `flag` on purple. */
export function badge(ctx, label, flag, y) {
  ctx.save();
  ctx.font = "800 34px 'Plus Jakarta Sans',sans-serif";
  const left = Math.min(620, ctx.measureText(label).width) + 48;
  const right = flag ? ctx.measureText(flag).width + 44 : 0;
  ctx.restore();
  const x = (WIDTH - left - right) / 2;
  drawBox(ctx, x, y - 36, left + right, 70, lime(ctx, x, x + left), PURPLE, 3);
  words(ctx, label, x + left / 2, y + 11, 34, { weight: 600, maxWidth: left - 36 });
  if (!flag) return;
  drawBox(ctx, x + left, y - 36, right, 70, PURPLE);
  words(ctx, flag, x + left + right / 2, y + 11, 34, { color: '#fff' });
}
