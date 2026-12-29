/* A player's totals in blue boxes under their photo. */
import { fade, roundRect } from '../canvas.js';
import { COLORS, border, brand, slanted, text } from './theme.js';

const TILE = { width: 310, height: 136, gap: 15 };

export const NIGHT_PLAYER_CARD = {
  label: 'UCL',
  draw(ctx, width, height, info, safeTop, safeBottom) {
    const top = height - safeBottom - 2 * (TILE.height + TILE.gap) - 45;
    fade(ctx, top - 430, top + 60, '3,3,70');
    ctx.fillStyle = 'rgba(3,3,70,.9)';
    ctx.fillRect(0, top + 60, width, height - top - 60);
    border(ctx, width, height);
    brand(ctx);
    slanted(ctx, info.name.toUpperCase(), 540, top - 80, 140, { maxWidth: 900 });
    text(ctx, `${info.role}  •  ${info.season}`.toUpperCase(), 540, top - 30, 34, {
      color: COLORS.cyan,
      letterSpacing: 4,
    });
    info.tiles.forEach(([value, label], i) => {
      const x = 60 + (i % 3) * (TILE.width + TILE.gap);
      const y = top + Math.floor(i / 3) * (TILE.height + TILE.gap);
      roundRect(ctx, x, y, TILE.width, TILE.height, 14, COLORS.blue);
      const middle = x + TILE.width / 2;
      text(ctx, value, middle, y + 88, 90, { weight: 900, maxWidth: 280 });
      text(ctx, label.toUpperCase(), middle, y + 122, 28, { letterSpacing: 2, maxWidth: 290 });
    });
  },
};
