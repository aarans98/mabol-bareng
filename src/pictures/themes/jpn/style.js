/* JPN: the parts of a Japanese football trading card. */
import { drawCrest } from '../../assets.js';
import { WIDTH, drawText, polygon, drawBox } from '../../canvas.js';

export const BLACK = '#0b0b10';
export const BLUE = '#0b57d0';
const RAYS = 90;

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'jpn', color: BLACK, ...options });

/** Black lettering inside a thick white edge, as card names are printed. */
export const shout = (ctx, value, x, y, size, options = {}) =>
  words(ctx, value, x, y, size, { stroke: '#fff', strokeWidth: size * 0.18, ...options });

/** White and pale blue speed lines bursting out of a blue sky. */
export function burst(ctx, height) {
  const [x, y] = [WIDTH / 2, height * 0.42];
  const sky = ctx.createRadialGradient(x, y, 60, x, y, height * 0.7);
  sky.addColorStop(0, '#e9fbff');
  sky.addColorStop(0.35, '#37b6f5');
  sky.addColorStop(1, '#0a3d9c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, height);
  for (let i = 0; i < RAYS; i++) {
    const angle = (i / RAYS) * Math.PI * 2;
    const spread = 0.006 + (i % 4) * 0.004;
    const inner = 260 + (i % 7) * 50;
    const at = (turn, far) => [x + Math.cos(turn) * far, y + Math.sin(turn) * far];
    const ray = [at(angle, inner), at(angle - spread, height), at(angle + spread, height)];
    polygon(ctx, ray, i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(150,240,255,.7)');
  }
}

/** The league's name on a black tag, crest opposite. */
export function mark(ctx) {
  drawBox(ctx, 50, 70, 620, 78, BLACK, '#fff', 5);
  words(ctx, 'LIGA PROGRAM SEHAT', 360, 123, 38, { color: '#fff', maxWidth: 580 });
  drawCrest(ctx, 'program', 952, 120, 126);
}

/** The black strip of tags along the foot of a card. */
export function tags(ctx, height) {
  ctx.fillStyle = BLACK;
  ctx.fillRect(0, height - 50, WIDTH, 50);
  drawBox(ctx, 30, height - 44, 150, 38, '#d81f2a', '#fff', 3);
  words(ctx, 'リーグ', 105, height - 15, 26, { color: '#fff' });
  drawBox(ctx, 196, height - 44, 150, 38, '#fff');
  words(ctx, 'LPS', 271, height - 15, 26);
  words(ctx, '健康リーグ', WIDTH - 30, height - 15, 24, { color: '#fff', align: 'right' });
}

/** A football-patterned stat orb with its heading above, as on the card. */
export function orb(ctx, x, y, { value, label, color }) {
  const ball = ctx.createRadialGradient(x - 18, y - 18, 8, x, y, 62);
  ball.addColorStop(0, '#fff');
  ball.addColorStop(0.35, color);
  ball.addColorStop(1, BLACK);
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(x, y, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 7;
  ctx.stroke();
  const figure = { color: '#fff', stroke: BLACK, strokeWidth: 12, maxWidth: 100 };
  words(ctx, value, x, y + 26, 72, figure);
  shout(ctx, label.toUpperCase(), x, y - 64, 30, { maxWidth: 220 });
}
