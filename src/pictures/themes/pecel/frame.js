/* The stall banner around the photo: lettering on top, the menu line underneath. */
import { drawCrest } from '../../assets.js';
import { drawBox } from '../../canvas.js';
import { INK, LIME, blueWords, hem, lettering, mark, nameTag, words } from './style.js';

/** The champions, listed like the dishes on a stall's cloth. */
function squadLines(ctx, squad, top) {
  const half = Math.ceil(squad.length / 2);
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(0, top - 40, 1080, 100);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  •  '), 540, top + i * 38, 30),
  );
}

function draw(ctx, width, height, info, safeTop, safeBottom) {
  const base = height - safeBottom;
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(0, 0, width, safeTop + 320);
  ctx.fillRect(0, base - 340, width, height - base + 340);
  mark(ctx);
  if (info.squad) squadLines(ctx, info.squad, base - 400);
  lettering(ctx, info.name.toUpperCase(), 540, safeTop + 270, 130);
  lettering(ctx, info.kicker.toUpperCase(), 540, base - 250, 62);
  nameTag(ctx, `${info.teamTitle}  •  ${info.week}`, base - 180);
  blueWords(ctx, `${info.hero} ${info.heroLabel}`, 540, base - 60, 90);
  drawCrest(ctx, info.team, 110, base - 100, 120);
  drawCrest(ctx, info.team, 970, base - 100, 120);
  hem(ctx, height);
}

/* the squad is part of the banner, so there is no panel on top */
export const PECEL_FRAME = { label: 'Pecel Lele', draw, panel() {} };

/** A player's numbers along the foot, on lime price tags. */
export function pecelBadge(ctx, { badge, x, y }) {
  drawBox(ctx, x - 135, y - 44, 270, 88, LIME, INK, 5);
  const caption = `${badge.value} ${badge.label.toUpperCase()}`;
  words(ctx, caption, x, y + 14, 40, { maxWidth: 240 });
}
