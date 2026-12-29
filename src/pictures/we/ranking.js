/* Top scorers or assists as a WE list: names only. */
import {
  AREA,
  LEFT,
  backdrop,
  caption,
  footer,
  header,
  row,
  sentence,
  subtitle,
  text,
} from './theme.js';

const GAMES_X = 800;
const TOTAL_X = 940;
const HEAD = 60;

export function paintWeRanking(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  header(ctx, sentence(info.title));
  subtitle(ctx, sentence(info.subtitle));
  const top = 240;
  caption(ctx, LEFT, top, AREA, HEAD);
  const white = { color: '#fff', weight: 700 };
  text(ctx, 'Player', LEFT + 36, top + 41, 30, { ...white, align: 'left' });
  text(ctx, 'Games', GAMES_X, top + 41, 30, white);
  text(ctx, sentence(info.unit), TOTAL_X, top + 41, 30, white);
  const room = height - safeBottom - 130 - top - HEAD;
  const tall = Math.min(100, room / info.rows.length);
  info.rows.forEach((player, i) => {
    const y = top + HEAD + i * tall;
    const size = Math.min(34, tall * 0.55);
    const baseline = y + tall / 2 + size * 0.35;
    row(ctx, LEFT, y, AREA, tall, i === 0);
    ctx.fillStyle = 'rgba(0,0,0,.1)';
    ctx.fillRect(TOTAL_X - 70, y, 140, tall - 4);
    text(ctx, player.name, LEFT + 36, baseline, size, { align: 'left', maxWidth: 620 });
    text(ctx, player.games, GAMES_X, baseline, size);
    text(ctx, player.total, TOTAL_X, baseline, size, { weight: 700 });
  });
  footer(ctx, sentence(info.title), height, safeBottom);
}
