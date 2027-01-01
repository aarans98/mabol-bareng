/* The sticker card: flame strip and blue badge on the left, the name running up it,
   and the player's line in a box along the foot. */
import { drawCrest } from '../../assets.js';
import { drawBox } from '../../canvas.js';
import { BLUE, NAVY, RED, badgeBox, sideStrip, words } from './style.js';

const STRIP_WIDTH = 150;
const BOX_LEFT = 186;
const BOX_HEIGHT = 126;
const SQUAD_HEIGHT = 92;

/** First name above, surname in capitals, both read from the foot upwards. */
function sideName(ctx, name, bottom, room) {
  const parts = name.trim().split(/\s+/);
  const surname = parts.pop().toUpperCase();
  const lines = parts.length ? [parts.join(' '), surname] : [surname];
  const look = { align: 'left', color: RED, stroke: '#fff', strokeWidth: 12, maxWidth: room };
  ctx.save();
  ctx.translate(lines.length > 1 ? 74 : 110, bottom);
  ctx.rotate(-Math.PI / 2);
  lines.forEach((line, i) => words(ctx, line, 0, i * 74, lines.length > 1 ? 78 : 112, look));
  ctx.restore();
}

function credit(ctx, top) {
  ctx.save();
  ctx.translate(1046, top);
  ctx.rotate(Math.PI / 2);
  words(ctx, '© LIGA PROGRAM SEHAT', 0, 0, 24, { align: 'left', color: '#fff' });
  ctx.restore();
}

function squadStrip(ctx, squad, top) {
  const half = Math.ceil(squad.length / 2);
  ctx.fillStyle = 'rgba(7,7,15,.82)';
  ctx.fillRect(BOX_LEFT, top, 1040 - BOX_LEFT, SQUAD_HEIGHT);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  /  '), 613, top + 38 + i * 38, 32, { color: '#fff', maxWidth: 820 }),
  );
}

function footBox(ctx, info, top) {
  drawBox(ctx, BOX_LEFT, top, 1040 - BOX_LEFT, BOX_HEIGHT, 'rgba(255,255,255,.95)', NAVY, 4);
  const look = { align: 'left', maxWidth: 660 };
  words(ctx, info.kicker.toUpperCase(), 212, top + 56, 48, { ...look, color: BLUE });
  words(ctx, `${info.teamTitle}  •  ${info.week}`, 212, top + 104, 34, { ...look, color: NAVY });
  drawCrest(ctx, info.team, 966, top + BOX_HEIGHT / 2, 96);
}

function heroBox(ctx, info, bottom) {
  drawBox(ctx, 840, bottom - 190, 200, 190, RED, '#fff', 5);
  words(ctx, info.hero, 940, bottom - 62, 130, { color: '#fff', maxWidth: 170 });
  words(ctx, info.heroLabel.toUpperCase(), 940, bottom - 20, 32, { color: '#fff', maxWidth: 180 });
}

function draw(ctx, width, height, info, safeTop, safeBottom) {
  const boxTop = height - safeBottom - BOX_HEIGHT - 24;
  const squadTop = boxTop - SQUAD_HEIGHT;
  sideStrip(ctx, height, STRIP_WIDTH, 130);
  badgeBox(ctx, 34, safeTop + 40, info.team);
  credit(ctx, safeTop + 40);
  if (info.squad) squadStrip(ctx, info.squad, squadTop);
  footBox(ctx, info, boxTop);
  heroBox(ctx, info, (info.squad ? squadTop : boxTop) - 16);
  const nameFoot = height - safeBottom - 30;
  sideName(ctx, info.name, nameFoot, nameFoot - safeTop - 420);
}

/* the squad is part of the card, so there is no panel on top */
export const WC02_FRAME = { label: 'WC02', draw, panel() {} };

const BADGE_COLORS = { goals: RED, assists: '#1a8f45', cleanSheets: BLUE };

/** A player's numbers along the foot, on blue tags like the tournament box. */
export function wc02Badge(ctx, { badge, x, y }) {
  drawBox(ctx, x - 135, y - 44, 270, 88, BADGE_COLORS[badge.key] || NAVY, '#fff', 5);
  const caption = `${badge.value} ${badge.label.toUpperCase()}`;
  words(ctx, caption, x, y + 15, 44, { color: '#fff', maxWidth: 240 });
}
