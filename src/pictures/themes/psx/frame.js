/* PSX photo frame: the photo in a blue preview window over a yellow-cursor name box. */
import { drawCrest, drawPhotoIn, photo } from '../../assets.js';
import { linearGradient } from '../../canvas.js';
import { YELLOW, box, mark, screen, titleBar, words } from './style.js';

function preview(ctx, area, isFrameOnly) {
  const { x, y, width, height } = area;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  if (isFrameOnly) ctx.clearRect(x, y, width, height);
  else if (photo.image) drawPhotoIn(ctx, area);
  else {
    ctx.fillStyle = linearGradient(ctx, 0, y, 0, y + height, ['#1d3f9e', '#0a1440']);
    ctx.fillRect(x, y, width, height);
    words(ctx, 'UPLOAD YOUR PHOTO', 540, y + height - 50, 40);
  }
  ctx.restore();
  ctx.strokeStyle = '#c9cede';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, width, height);
}

function squadLines(ctx, squad, top) {
  const half = Math.ceil(squad.length / 2);
  [squad.slice(0, half), squad.slice(half)].forEach((names, i) =>
    words(ctx, names.join('  ').toUpperCase(), 540, top + i * 38, 30, { maxWidth: 960 }),
  );
}

function draw(ctx, width, height, info, safeTop, safeBottom, isFrameOnly) {
  const base = height - safeBottom;
  screen(ctx, height);
  mark(ctx);
  titleBar(ctx, info.kicker.toUpperCase(), safeTop + 280);
  const top = safeTop + 340;
  const bottom = base - 250 - (info.squad ? 80 : 0);
  preview(ctx, { x: 100, y: top, width: 880, height: bottom - top }, isFrameOnly);
  box(ctx, 100, bottom + 24, 880, 100, '#10172a', true);
  words(ctx, info.name.toUpperCase(), 540, bottom + 98, 68, { maxWidth: 840 });
  if (info.squad) squadLines(ctx, info.squad, bottom + 170);
  const line = `${info.hero} ${info.heroLabel}  -  ${info.teamTitle}`.toUpperCase();
  words(ctx, line, 540, base - 74, 40, { color: YELLOW, maxWidth: 800 });
  words(ctx, info.week.toUpperCase(), 540, base - 26, 30, { maxWidth: 800 });
  drawCrest(ctx, info.team, 80, base - 62, 96);
}

/* the squad is part of the layout, so there is no panel on top */
export const PSX_FRAME = { label: 'WE PSX', draw, panel: () => {} };
