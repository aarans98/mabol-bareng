/* A player's totals in the theme's boxes under their photo. */
import { fade } from '../canvas.js';
import { brand, panel, text } from './kit.js';

const TILE = { width: 305, height: 130, gap: 14 };

export function paintCard(skin, ctx, width, height, info, safeTop, safeBottom) {
  const top = height - safeBottom - 2 * (TILE.height + TILE.gap) - 70;
  fade(ctx, top - 430, top, skin.tint);
  ctx.fillStyle = `rgba(${skin.tint},.88)`;
  ctx.fillRect(0, top, width, height - top);
  skin.edges(ctx, width, height, skin.accent);
  brand(ctx, skin);
  skin.title(ctx, info.name.toUpperCase(), top - 110, skin.accent);
  text(ctx, skin, `${info.role}  •  ${info.season}`.toUpperCase(), 540, top - 25, 34, {
    color: skin.text,
    letterSpacing: 3,
  });
  info.tiles.forEach(([value, label], i) => {
    const x = 68 + (i % 3) * (TILE.width + TILE.gap);
    const y = top + Math.floor(i / 3) * (TILE.height + TILE.gap);
    panel(ctx, skin, x, y, TILE.width, TILE.height);
    const middle = x + TILE.width / 2;
    text(ctx, skin, value, middle, y + 80, 74, { maxWidth: 270 });
    text(ctx, skin, label.toUpperCase(), middle, y + 116, 28, { maxWidth: 270 });
  });
}
