/* A player or team frame: photo in the middle, name and number on a blue bar. */
import { drawCrest } from '../assets.js';
import { fade, roundRect } from '../canvas.js';
import { COLORS, border, brand, text } from './theme.js';

const BAR = 190;

export const NIGHT_FRAME = {
  label: 'UCL',
  draw(ctx, width, height, info, safeTop, safeBottom) {
    const top = height - safeBottom - BAR - 120;
    fade(ctx, top - 260, height, '3,3,70');
    border(ctx, width, height);
    brand(ctx);

    roundRect(ctx, 190, top - 76, 700, 78, [14, 14, 0, 0], '#0a0e6e');
    text(ctx, info.kicker, 540, top - 22, 44, { weight: 900, letterSpacing: 3, maxWidth: 660 });
    ctx.fillStyle = COLORS.blue;
    ctx.fillRect(60, top, 960, BAR);
    ctx.fillStyle = '#0a0e6e';
    ctx.fillRect(260, top, 560, BAR);
    drawCrest(ctx, info.team, 160, top + BAR / 2, 140);
    text(ctx, info.name.toUpperCase(), 540, top + 118, 100, { weight: 900, maxWidth: 520 });
    text(ctx, info.hero, 920, top + 122, 130, { weight: 900, maxWidth: 170 });
    text(ctx, info.heroLabel, 920, top + 168, 30, { color: COLORS.cyan, maxWidth: 170 });
    const line = `${info.teamTitle} • ${info.week}`.toUpperCase();
    text(ctx, line, 540, top + BAR + 55, 30, { color: COLORS.cyan, letterSpacing: 4 });
  },
};
