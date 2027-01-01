/* The lettering on a card: the number and crests at the side, the name and details below. */
import { drawCrest } from '../../assets.js';
import { rule, words } from './art.js';

const STAT_GAP = 190;

export function sideColumn(ctx, palette, info, top) {
  const shadow = { color: palette.ink, maxWidth: 190, glow: `rgb(${palette.plate})` };
  words(ctx, info.hero, 265, top + 220, 176, shadow);
  words(ctx, info.heroLabel.toUpperCase(), 265, top + 265, 34, { ...shadow, color: palette.soft });
  ctx.fillStyle = palette.line;
  ctx.fillRect(220, top + 290, 90, 3);
  drawCrest(ctx, info.team, 265, top + 355, 90);
  drawCrest(ctx, 'program', 265, top + 465, 100);
}

function statRow(ctx, palette, stats, y) {
  stats.forEach(([value, label], i) => {
    const x = 540 + (i - (stats.length - 1) / 2) * STAT_GAP;
    words(ctx, value, x, y, 56, { color: palette.ink });
    words(ctx, label.toUpperCase(), x, y + 30, 22, { color: palette.soft, letterSpacing: 3 });
  });
}

function squadRows(ctx, palette, squad, y) {
  const half = Math.ceil(squad.length / 2);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  •  '), 540, y + i * 34, 28, { color: palette.ink, maxWidth: 640 }),
  );
}

export function namePlate(ctx, palette, info, bottom) {
  const small = { color: palette.soft, maxWidth: 680 };
  words(ctx, palette.label.toUpperCase(), 540, bottom - 318, 30, { ...small, letterSpacing: 16 });
  const name = { color: palette.ink, maxWidth: 680, letterSpacing: 4 };
  words(ctx, info.name.toUpperCase(), 540, bottom - 222, 104, name);
  rule(ctx, palette, bottom - 200, 310);
  words(ctx, `${info.teamTitle}  •  ${info.week}`, 540, bottom - 164, 30, small);
  if (info.squad) squadRows(ctx, palette, info.squad, bottom - 124);
  else if (info.stats) statRow(ctx, palette, info.stats, bottom - 110);
}
