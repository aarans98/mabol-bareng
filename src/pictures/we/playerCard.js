/* A player's totals as the stat column of a WE edit screen, under their photo. */
import { AREA, LEFT, backdrop, caption, header, row, text } from './theme.js';

const LINE = 70;
const BAR = { x: 720, width: 300 };
/* the longer the bar, the hotter its colour */
const HEAT = [
  [0.85, '#e0322f'],
  [0.7, '#f08a1d'],
  [0.35, '#e6d21f'],
  [0, '#fff'],
];

export const WE_PLAYER_CARD = {
  label: 'WE',
  backdrop,
  draw(ctx, width, height, info, safeTop, safeBottom) {
    header(ctx, 'Player stats');
    const top = height - safeBottom - 30 - 80 - info.tiles.length * LINE;
    caption(ctx, LEFT, top, AREA, 80);
    const white = { color: '#fff', weight: 700 };
    text(ctx, info.name, LEFT + 24, top + 55, 44, { ...white, align: 'left', maxWidth: 560 });
    text(ctx, `${info.role} · ${info.season}`, LEFT + AREA - 24, top + 52, 26, {
      color: '#fff',
      align: 'right',
      maxWidth: 420,
    });
    const most = Math.max(1, ...info.tiles.map(([value]) => value));
    info.tiles.forEach(([value, label], i) => {
      const y = top + 80 + i * LINE;
      const share = value / most;
      row(ctx, LEFT, y, AREA, LINE, false);
      text(ctx, label, LEFT + 24, y + 45, 30, { align: 'left' });
      text(ctx, value, BAR.x - 30, y + 46, 36, { align: 'right', weight: 700 });
      ctx.fillStyle = '#2b2e36';
      ctx.fillRect(BAR.x, y + 24, BAR.width, 22);
      ctx.fillStyle = HEAT.find(([least]) => share >= least)[1];
      ctx.fillRect(BAR.x, y + 24, BAR.width * share, 22);
    });
  },
};
