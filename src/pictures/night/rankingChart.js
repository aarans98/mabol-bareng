/* The same leaders as bars: games played beside the total. */
import { linearGradient, roundRect } from '../canvas.js';
import { HEADER_FOOT, backdrop, banner, text } from './theme.js';

const HEAVY = { weight: 900 };
const BARS = 8;
const LEFT = 90;
const RIGHT = 1045;
const GAMES = ['#a320f5', '#f25ca2'];
const TOTAL = ['#6bf08c', '#6ee8ff'];

function bar(ctx, value, x, width, floor, scale, colors) {
  const top = floor - value * scale;
  const fill = linearGradient(ctx, 0, top, 0, floor, colors);
  roundRect(ctx, x, top, width, floor - top, [6, 6, 0, 0], fill);
  text(ctx, value, x + width / 2, top - 12, 32, HEAVY);
}

/** Round numbers for the grid lines, so the tallest bar always fits under the top one. */
function gridStep(max) {
  const steps = [1, 2, 5, 10, 25, 50, 100, 200];
  return steps.find((step) => step * 5 >= max) || Math.ceil(max / 5);
}

export function paintRankingChart(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  banner(ctx, info.title, info.subtitle);
  const rows = info.rows.slice(0, BARS);
  const top = HEADER_FOOT + 240;
  const floor = height - safeBottom - 150;
  const step = gridStep(Math.max(...rows.map((row) => Math.max(row.games, row.total))));
  const scale = (floor - top) / (step * 5);
  for (let i = 0; i <= 5; i++) {
    const y = floor - i * step * scale;
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.fillRect(LEFT, y, RIGHT - LEFT, i ? 2 : 4);
    text(ctx, i * step, LEFT - 16, y + 10, 28, { ...HEAVY, align: 'right' });
  }
  const slot = (RIGHT - LEFT) / rows.length;
  const thick = Math.min(46, slot * 0.34);
  rows.forEach((row, i) => {
    const x = LEFT + slot * (i + 0.5);
    bar(ctx, row.games, x - thick - 4, thick, floor, scale, GAMES);
    bar(ctx, row.total, x + 4, thick, floor, scale, TOTAL);
    text(ctx, row.name.toUpperCase(), x, floor + 50, 30, { ...HEAVY, maxWidth: slot - 8 });
  });
  [
    ['GAMES', GAMES, 380],
    [info.unit, TOTAL, 640],
  ].forEach(([name, colors, x]) => {
    const y = height - safeBottom - 40;
    roundRect(ctx, x, y - 30, 36, 36, 8, colors[0]);
    text(ctx, name, x + 50, y, 32, { ...HEAVY, align: 'left' });
  });
}
