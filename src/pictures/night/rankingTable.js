/* All-time leaders as a ranked list. */
import { COLORS, HEADER_FOOT, backdrop, banner, text } from './theme.js';

const HEAVY = { weight: 900 };
const LEFT = 40;
const AREA = 1000;
const GAMES_X = 800;
const TOTAL_LEFT = 880;

function paintRow(ctx, row, top, tall) {
  const middle = top + tall / 2;
  const size = Math.min(52, tall * 0.62);
  const baseline = middle + size * 0.34;
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(LEFT, top, AREA, tall - 4);
  ctx.fillStyle = COLORS.blue;
  ctx.fillRect(LEFT + TOTAL_LEFT, top, AREA - TOTAL_LEFT, tall - 4);
  text(ctx, row.name.toUpperCase(), LEFT + 40, baseline, size, {
    ...HEAVY,
    align: 'left',
    maxWidth: 600,
  });
  text(ctx, row.games, LEFT + GAMES_X, baseline, size, HEAVY);
  text(ctx, row.total, LEFT + (TOTAL_LEFT + AREA) / 2, baseline, size * 1.1, HEAVY);
}

export function paintRankingTable(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  banner(ctx, info.title, info.subtitle);
  const top = HEADER_FOOT + 240;
  const tall = Math.min(100, (height - safeBottom - 35 - top) / info.rows.length);
  const head = (value, x) => text(ctx, value, x, top - 20, 30, HEAVY);
  head('GAMES', LEFT + GAMES_X);
  head('PLAYER', LEFT + 90);
  head(info.unit, LEFT + (TOTAL_LEFT + AREA) / 2);
  info.rows.forEach((row, i) => paintRow(ctx, row, top + i * tall, tall));
}
