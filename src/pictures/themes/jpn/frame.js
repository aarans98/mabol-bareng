/* A trading card: speed lines, the name running up one side, a slogan down the other,
   a white text box and stat orbs. */
import { drawCrest } from '../../assets.js';
import { drawBox } from '../../canvas.js';
import { BLACK, BLUE, mark, orb, shout, tags, words } from './style.js';

const SLOGAN = 'サッカー最高！！';
const BOX_HEIGHT = 118;
/* from the top of the white box down to the frame's foot: the box sits just above the tags */
const BOX_RISE = 186;
const SQUAD_HEIGHT = 92;

function sideName(ctx, name, bottom, room) {
  ctx.save();
  ctx.translate(124, bottom);
  ctx.rotate(-Math.PI / 2);
  shout(ctx, name.toUpperCase(), 0, 0, 118, { align: 'left', maxWidth: room });
  ctx.restore();
}

/** Japanese reads top to bottom: one character under the next. */
function slogan(ctx, top, room) {
  const letters = [...SLOGAN];
  const step = Math.min(84, room / letters.length);
  letters.forEach((letter, i) => shout(ctx, letter, 996, top + (i + 1) * step, step * 0.86));
}

function squadStrip(ctx, squad, top) {
  const half = Math.ceil(squad.length / 2);
  ctx.fillStyle = 'rgba(11,11,16,.8)';
  ctx.fillRect(40, top, 1000, SQUAD_HEIGHT);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  /  '), 540, top + 38 + i * 38, 28, { color: '#fff' }),
  );
}

function textBox(ctx, info, top) {
  drawBox(ctx, 40, top, 1000, BOX_HEIGHT, 'rgba(255,255,255,.95)', BLACK, 4);
  words(ctx, info.kicker.toUpperCase(), 70, top + 48, 34, {
    align: 'left',
    color: BLUE,
    maxWidth: 800,
  });
  const line = `${info.teamTitle}  /  ${info.week}`;
  words(ctx, line, 70, top + 96, 30, { align: 'left', maxWidth: 800 });
  drawCrest(ctx, info.team, 962, top + 59, 94);
}

function draw(ctx, width, height, info, safeTop, safeBottom) {
  const base = height - safeBottom;
  const boxTop = base - BOX_RISE;
  mark(ctx);
  // the side name stops above the squad strip, so the two never touch
  const nameFoot = boxTop - (info.squad ? SQUAD_HEIGHT + 50 : 30);
  sideName(ctx, info.name, nameFoot, nameFoot - safeTop - 200);
  slogan(ctx, safeTop + 180, boxTop - safeTop - 210);
  if (info.squad) squadStrip(ctx, info.squad, boxTop - SQUAD_HEIGHT);
  textBox(ctx, info, boxTop);
  orb(ctx, 870, boxTop - 185, { value: info.hero, label: info.heroLabel, color: '#e8432e' });
  tags(ctx, height);
}

/* the squad is part of the card, so there is no panel on top */
export const JPN_FRAME = { label: 'JPN', draw, panel() {} };

const ORB_COLORS = { goals: '#d81f2a', assists: '#1ea53c', cleanSheets: '#0b57d0' };

/** A player's numbers along the foot, as orbs. */
export function jpnBadge(ctx, { badge, x, y }) {
  const color = ORB_COLORS[badge.key] || '#333';
  orb(ctx, x, y - 6, { value: badge.value, label: badge.label, color });
}
