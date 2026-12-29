/* The deep-blue match-night look shared by these pictures. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { WIDTH, drawText, linearGradient } from '../canvas.js';

export const COLORS = {
  cyan: '#63ecff',
  blue: '#1f37f0',
  panel: 'rgba(6,8,92,.88)',
  line: 'rgba(90,130,255,.55)',
};
/* where a picture's content sits when its headline runs up the left edge */
export const SIDE = { left: 215, width: 830 };
/* headlines start below this, under the badge and league name */
export const HEADER_FOOT = 170;

const STREAKS = ['#63ecff', '#ffffff', '#ff4fb4', '#7b5cff', '#ff8a4f', '#2f6bff'];

/** Condensed text, the body style of this theme. Bold unless a weight is given. */
export const text = (ctx, value, x, y, size, options) =>
  drawText(ctx, value, x, y, size, { font: 'condensed', weight: 700, ...options });

/** Bundles of bright curves in two opposite corners. */
function streaks(ctx, width, height) {
  ctx.save();
  ctx.lineWidth = 7;
  STREAKS.concat(STREAKS).forEach((color, i) => {
    const step = i * 24;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.85 - i * 0.05;
    ctx.beginPath();
    ctx.moveTo(width - 620 + step, -10);
    ctx.bezierCurveTo(width - 260 + step, 50, width - 90 + step / 3, 210, width + 10, 560 - step);
    ctx.moveTo(-10, height - 520 + step);
    ctx.bezierCurveTo(
      90,
      height - 200 + step / 3,
      260 - step,
      height - 50,
      620 - step,
      height + 10,
    );
    ctx.stroke();
  });
  ctx.restore();
}

const BORDER = ['#1f37f0', '#63ecff', '#6bf08c', '#f0d24a', '#ff4fb4', '#8c2ff5'];

/** The rainbow line around a picture that has a photo. */
export function border(ctx, width, height) {
  ctx.strokeStyle = linearGradient(ctx, 0, 0, width, height, BORDER);
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, width - 56, height - 56);
}

/** Blue night sky, or the user's photo tinted blue. */
export function backdrop(ctx, height) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, WIDTH, height, ['#0b1fb4', '#03035c', '#01012e']);
  ctx.fillRect(0, 0, WIDTH, height);
  if (photo.image) {
    drawCoverPhoto(ctx, height);
    ctx.fillStyle = `rgba(3,3,80,${0.75 * (1 - photo.transparency)})`;
    ctx.fillRect(0, 0, WIDTH, height);
  }
  streaks(ctx, WIDTH, height);
}

/** Slanted condensed capitals, the headline style of this theme. */
export function slanted(ctx, value, x, y, size, options = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  text(ctx, value, 0, 0, size, { weight: 900, ...options });
  ctx.restore();
}

/** The league's name top left and its badge top right, the same on every picture. */
export function brand(ctx) {
  drawCrest(ctx, 'program', WIDTH - 110, 112, 130);
  text(ctx, 'LIGA PROGRAM SEHAT', 70, 92, 34, { align: 'left', letterSpacing: 6 });
}

/** Headline across the top. */
export function banner(ctx, title, subtitle) {
  brand(ctx);
  slanted(ctx, title, 540, HEADER_FOOT + 110, 112, { maxWidth: 940 });
  text(ctx, subtitle, 540, HEADER_FOOT + 160, 34, {
    color: COLORS.cyan,
    letterSpacing: 6,
    maxWidth: 780,
  });
}

/** A headline running up the left edge. */
export function sideTitle(ctx, accent, rest, height, safeBottom) {
  brand(ctx);
  const room = height - safeBottom - HEADER_FOOT - 90;
  ctx.save();
  ctx.translate(166, height - safeBottom - 45);
  ctx.rotate(-Math.PI / 2);
  const size = 140;
  ctx.font = `900 ${size}px 'Barlow Condensed', sans-serif`;
  const full = ctx.measureText(`${accent} ${rest}`.trim()).width;
  const k = Math.min(1, room / full);
  ctx.scale(k, 1);
  slanted(ctx, accent, 0, 0, size, { align: 'left', color: COLORS.cyan, maxWidth: room / k });
  const shift = rest ? ctx.measureText(`${accent} `).width : 0;
  if (rest) slanted(ctx, rest, shift, 0, size, { align: 'left', maxWidth: room / k });
  ctx.restore();
}
