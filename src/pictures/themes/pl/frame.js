/* PL's photo frame: a badge, a purple headline and the photo in a card with a name band.
   A champion squad sits below the card. */
import { drawCrest, drawPhotoIn, photo } from '../../assets.js';
import { WIDTH, drawBox } from '../../canvas.js';
import { LINE, badge, crown, foot, lime, paper, words } from './style.js';

/** "PLAYER OF THE MATCH" reads as the reference does: a small "OF THE" between big words. */
function headline(ctx, kicker, y) {
  const [first, rest] = kicker.split(' OF THE ');
  if (!rest) return words(ctx, kicker, 540, y + 50, 70, { weight: 900, maxWidth: 940 });
  words(ctx, `${first} OF THE`, 540, y, 66, { weight: 900, maxWidth: 940 });
  words(ctx, rest, 540, y + 88, 100, { weight: 900, maxWidth: 940 });
}

/** The photo, or a plain figure until one is added; left clear on a frame-only picture. */
function photoWindow(ctx, box, isFrameOnly) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();
  if (isFrameOnly) ctx.clearRect(box.x, box.y, box.width, box.height);
  else if (photo.image) drawPhotoIn(ctx, box);
  else {
    ctx.fillStyle = '#d8d4e3';
    ctx.fillRect(box.x, box.y, box.width, box.height);
    words(ctx, 'UPLOAD YOUR PHOTO', 540, box.y + box.height / 2, 44, { color: '#6d6478' });
  }
  ctx.restore();
}

function nameCard(ctx, name, top, bottom, isFrameOnly) {
  const box = { x: 200, y: top, width: 680, height: bottom - top };
  const band = 104;
  photoWindow(ctx, { ...box, height: box.height - band }, isFrameOnly);
  const bandTop = bottom - band;
  drawBox(ctx, box.x, bandTop, box.width, band, lime(ctx, box.x, 880));
  words(ctx, name, 540, bandTop + 72, 58, { maxWidth: 630 });
  drawBox(ctx, box.x - 6, top - 6, box.width + 12, box.height + 12, null, LINE, 3);
}

function squadLines(ctx, squad, top) {
  const half = Math.ceil(squad.length / 2);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  •  '), 540, top + i * 42, 30, { weight: 600, maxWidth: 940 }),
  );
}

function draw(ctx, width, height, info, safeTop, safeBottom, isFrameOnly) {
  const base = height - safeBottom;
  paper(ctx, height);
  crown(ctx);
  badge(ctx, info.week, 'WINNER', safeTop + 215);
  headline(ctx, info.kicker, safeTop + 320);
  const top = safeTop + 446;
  const bottom = base - 195 - (info.squad ? 92 : 0);
  nameCard(ctx, info.name, top, bottom, isFrameOnly);
  if (info.squad) squadLines(ctx, info.squad, bottom + 52);
  const line = `${info.hero} ${info.heroLabel}  •  ${info.teamTitle}`;
  words(ctx, line, WIDTH / 2, base - 138, 38, { maxWidth: 940 });
  foot(ctx, height);
  drawCrest(ctx, info.team, WIDTH / 2, base - 68, 104);
}

/* the squad is part of the layout, so there is no panel on top */
export const PL_FRAME = { label: 'PL', draw, panel: () => {} };
