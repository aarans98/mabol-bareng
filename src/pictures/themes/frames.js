/* Photo frames for Royal and Daylight, built from the theme's colours and headline. */
import { fade } from '../canvas.js';
import { brand, inkOn, panel, text } from './kit.js';
import { SKINS } from './skins.js';

function paintFrame(skin, ctx, width, height, info, safeTop, safeBottom) {
  const base = height - safeBottom;
  fade(ctx, safeTop + 300, 0, skin.tint);
  fade(ctx, base - 560, height, skin.tint);
  skin.edges(ctx, width, height, skin.accent);
  brand(ctx, skin);
  const kicker = { color: skin.text, letterSpacing: 3, maxWidth: 860 };
  text(ctx, skin, info.kicker, 540, safeTop + 210, 44, kicker);
  skin.title(ctx, info.name.toUpperCase(), base - 235, skin.accent);
  panel(ctx, skin, 240, base - 175, 600, 100, { lead: true });
  const hero = { color: inkOn(skin, true), maxWidth: 540 };
  text(ctx, skin, `${info.hero} ${info.heroLabel}`, 540, base - 102, 66, hero);
  const line = `${info.teamTitle}  •  ${info.week}`.toUpperCase();
  text(ctx, skin, line, 540, base - 38, 30, { color: skin.text, maxWidth: 960 });
}

const frame = (key) => {
  const skin = SKINS.find((one) => one.key === key);
  return { label: skin.label, draw: (...args) => paintFrame(skin, ...args) };
};

export const ORIGINAL_FRAMES = { royal: frame('royal'), daylight: frame('daylight') };
