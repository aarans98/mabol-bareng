/* PL's standings and season leaders: a title running up the side of a white sheet. */
import { drawCoverPhoto, drawCrest, photo } from '../../assets.js';
import { WIDTH, linearGradient, drawBox } from '../../canvas.js';
import { STANDING_COLUMNS, headings, rankingLine, standingLine } from './rows.js';
import { words } from './style.js';

function backdrop(ctx, height) {
  if (photo.image) drawCoverPhoto(ctx, height);
  ctx.save();
  if (photo.image) ctx.globalAlpha = 0.85 * (1 - photo.transparency);
  const colors = ['#6ff0f6', '#4aa3f7', '#7b6cf2'];
  ctx.fillStyle = linearGradient(ctx, 0, 0, WIDTH * 0.5, height, colors);
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.restore();
}

/** Badge at the top of the side strip, league and season reading upwards below it. */
function spine(ctx, height, season, safeTop, safeBottom) {
  drawCrest(ctx, 'program', 100, safeTop + 120, 140);
  ctx.save();
  ctx.translate(122, height - safeBottom - 60);
  ctx.rotate(-Math.PI / 2);
  const room = height - safeTop - safeBottom - 290;
  const label = `Liga Program Sehat  ${season}`;
  words(ctx, label, 0, 0, 70, { align: 'left', maxWidth: room });
  ctx.restore();
}

/** Draws the sheet and returns the space its rows can use. */
function sheet(ctx, height, info, title, { safeTop, safeBottom, isFrameOnly }) {
  if (!isFrameOnly) backdrop(ctx, height);
  const top = safeTop + 40;
  const bottom = height - safeBottom - 40;
  drawBox(ctx, 200, top, WIDTH - 200, bottom - top, 'rgba(255,255,255,.92)');
  spine(ctx, height, info.subtitle, safeTop, safeBottom);
  words(ctx, title, 640, top + 96, 62, { weight: 900, maxWidth: 780 });
  return { headingY: top + 176, top: top + 196, bottom: bottom - 80, footY: bottom - 30 };
}

function lines(ctx, rows, area, tallest, draw) {
  const tall = Math.min(tallest, (area.bottom - area.top) / rows.length);
  rows.forEach((row, i) => draw(ctx, row, { rank: i + 1, top: area.top + i * tall, tall }));
}

export function paintPlStandings(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const options = { safeTop, safeBottom, isFrameOnly };
  const area = sheet(ctx, height, info, 'STANDINGS', options);
  headings(ctx, STANDING_COLUMNS, area.headingY);
  lines(ctx, info.rows, area, 120, standingLine);
  words(ctx, info.legend, 640, area.footY, 28, { weight: 600, maxWidth: 800 });
}

export function paintPlRanking(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const options = { safeTop, safeBottom, isFrameOnly };
  const area = sheet(ctx, height, info, info.title, options);
  const columns = [
    ['Games', null, 870],
    [info.unit, null, 1000],
  ];
  headings(ctx, columns, area.headingY);
  lines(ctx, info.rows, area, 96, rankingLine);
}
