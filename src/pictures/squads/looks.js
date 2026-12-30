/* How the squads picture looks in UCL, WE and each of the other themes. */
import { WIDTH, drawBox } from '../canvas.js';
import * as night from '../night/theme.js';
import { background, header, panel } from '../themes/kit.js';
import { psxPlayers } from '../themes/psx/squads.js';
import * as we from '../we/theme.js';
import { themeCard } from './cards.js';

export const nightLook = {
  page(ctx, { height, info, isFrameOnly, safeTop, safeBottom }) {
    if (!isFrameOnly) night.backdrop(ctx, height);
    night.brand(ctx);
    const y = Math.max(280, safeTop + 140);
    night.slanted(ctx, info.title.toUpperCase(), WIDTH / 2, y, 84, { maxWidth: 900 });
    night.text(ctx, info.week.toUpperCase(), WIDTH / 2, y + 62, 32, { letterSpacing: 3 });
    return { top: y + 100, bottom: height - safeBottom - 60 };
  },
  card(ctx, box) {
    drawBox(ctx, box.x, box.y, box.width, box.height, night.COLORS.panel);
    const names = { font: 'condensed', weight: 700 };
    return { heading: { ...names, weight: 900, color: night.COLORS.cyan }, names };
  },
};

export const weLook = {
  page(ctx, { height, info, isFrameOnly, safeBottom }) {
    if (!isFrameOnly) we.backdrop(ctx, height);
    we.header(ctx, info.title);
    we.subtitle(ctx, info.week);
    return { top: 240, bottom: height - safeBottom - 40 };
  },
  card(ctx, box) {
    we.row(ctx, box.x, box.y, box.width, box.height, false);
    we.caption(ctx, box.x, box.y, box.width, 96);
    const names = { font: 'menu', color: we.COLORS.ink };
    return { heading: { ...names, color: '#fff', weight: 700 }, names };
  },
};

export const skinLook = (skin) => ({
  /* a theme may list its players its own way */
  players: skin.key === 'psx' ? psxPlayers : null,
  page(ctx, { height, info, isFrameOnly, safeTop, safeBottom }) {
    if (!isFrameOnly) background(ctx, height, skin);
    const top = header(ctx, skin, height, safeTop, info.title, info.week) + 10;
    return { top, bottom: height - safeBottom - 60 };
  },
  card:
    themeCard(skin) ||
    ((ctx, box) => {
      panel(ctx, skin, box.x, box.y, box.width, box.height);
      const names = { font: skin.font, weight: skin.weight, color: skin.ink };
      return { heading: names, names };
    }),
});
