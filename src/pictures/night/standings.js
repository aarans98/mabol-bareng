/* League table with a coloured zone for the leaders. */
import { drawCrest } from '../assets.js';
import { roundRect } from '../canvas.js';
import { COLORS, HEADER_FOOT, SIDE, backdrop, sideTitle, text } from './theme.js';

const { left: LEFT, width: AREA } = SIDE;
const NUMBERS = [
  ['P', (row) => row.played, 478],
  ['W', (row) => row.won, 536],
  ['D', (row) => row.drawn, 592],
  ['L', (row) => row.lost, 648],
  ['GD', (row) => row.goalsFor - row.goalsAgainst, 716],
];
const PTS_X = 790;

function paintRow(ctx, row, index, top, tall) {
  const middle = top + tall / 2;
  const size = Math.min(50, tall * 0.42);
  const cell = (value, x, options) => text(ctx, value, x, middle + size * 0.35, size, options);
  ctx.fillStyle = index % 2 ? 'rgba(20,28,150,.9)' : COLORS.panel;
  ctx.fillRect(LEFT, top, AREA, tall - 4);
  if (row.isLeader) {
    ctx.fillStyle = '#35e06f';
    ctx.fillRect(LEFT, top, 10, tall - 4);
  }
  cell(index + 1, LEFT + 48);
  drawCrest(ctx, row.team, LEFT + 125, middle - 2, Math.min(90, tall * 0.68));
  cell(row.title.toUpperCase(), LEFT + 190, { align: 'left', maxWidth: 270 });
  for (const [, read, x] of NUMBERS) cell(read(row), LEFT + x);
  ctx.fillStyle = row.isLeader ? COLORS.blue : 'rgba(99,236,255,.18)';
  ctx.fillRect(LEFT + PTS_X - 30, top, 70, tall - 4);
  cell(row.points, LEFT + PTS_X + 5, { weight: 900 });
}

export function paintNightStandings(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  sideTitle(ctx, 'STANDINGS', '', height, safeBottom);
  text(ctx, info.subtitle, LEFT + AREA / 2, HEADER_FOOT + 60, 36, {
    letterSpacing: 4,
    maxWidth: AREA - 40,
  });
  const top = Math.max(safeTop, HEADER_FOOT - 80) + 180;
  const room = height - safeBottom - 130 - top - 60;
  const tall = Math.min(170, room / info.rows.length);
  const start = top + 60 + (room - tall * info.rows.length) / 2;
  const headY = start - 18;
  /* backing, so the corner streaks do not cross the headings */
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(LEFT, headY - 36, AREA, 50);
  text(ctx, 'POS', LEFT + 48, headY, 28);
  text(ctx, 'TEAM', LEFT + 190, headY, 28, { align: 'left' });
  for (const [name, , x] of NUMBERS) text(ctx, name, LEFT + x, headY, 28);
  text(ctx, 'PTS', LEFT + PTS_X + 5, headY, 28);
  info.rows.forEach((row, i) => paintRow(ctx, row, i, start + i * tall, tall));
  const legendY = height - safeBottom - 75;
  roundRect(ctx, LEFT + 10, legendY - 30, 14, 40, 6, '#35e06f');
  text(ctx, info.legend, LEFT + 40, legendY, 30, { align: 'left', letterSpacing: 3 });
}
