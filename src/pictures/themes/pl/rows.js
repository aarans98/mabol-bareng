/* Table lines on white: rank, crest, name and numbers, ruled like a league table. */
import { drawCrest } from '../../assets.js';
import { goalDifference } from '../../../domain/standings.js';
import { PURPLE, words } from './style.js';

const signed = (value) => (value > 0 ? `+${value}` : value);

export const STANDING_COLUMNS = [
  ['P', (row) => row.played, 660],
  ['W', (row) => row.won, 724],
  ['D', (row) => row.drawn, 788],
  ['L', (row) => row.lost, 852],
  ['GD', (row) => signed(goalDifference(row)), 932],
  ['PTS', (row) => row.points, 1018],
];

export const headings = (ctx, columns, y) =>
  columns.forEach(([label, , x]) => words(ctx, label, x, y, 26, { weight: 600, color: '#6d6478' }));

/** A line under each row: dashed under the leader, faint under the rest. */
function rule(ctx, y, isDashed) {
  ctx.save();
  ctx.strokeStyle = isDashed ? PURPLE : '#d9d4e2';
  ctx.lineWidth = 2;
  ctx.setLineDash(isDashed ? [10, 8] : []);
  ctx.beginPath();
  ctx.moveTo(340, y);
  ctx.lineTo(1050, y);
  ctx.stroke();
  ctx.restore();
}

export function standingLine(ctx, row, { rank, top, tall }) {
  const middle = top + tall / 2;
  const size = Math.max(30, Math.min(44, tall * 0.42));
  const baseline = middle + size * 0.35;
  words(ctx, rank, 248, baseline, size, { weight: 600 });
  drawCrest(ctx, row.team, 318, middle, Math.min(76, tall * 0.7));
  const name = { align: 'left', maxWidth: 250 };
  words(ctx, row.title || row.name, 372, baseline, size, name);
  for (const [label, read, x] of STANDING_COLUMNS) {
    const weight = label === 'PTS' ? 900 : 600;
    words(ctx, read(row), x, baseline, size, { weight, maxWidth: 62 });
  }
  rule(ctx, top + tall, rank === 1);
}

export function rankingLine(ctx, row, { rank, top, tall }) {
  const size = Math.min(44, tall * 0.5);
  const baseline = top + tall / 2 + size * 0.35;
  words(ctx, rank, 248, baseline, size, { weight: 600 });
  words(ctx, row.name, 320, baseline, size, { align: 'left', maxWidth: 480 });
  words(ctx, row.games, 870, baseline, size, { weight: 600 });
  words(ctx, row.total, 1000, baseline, size, { weight: 900 });
  rule(ctx, top + tall, rank === 1);
}
