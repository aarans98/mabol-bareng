/* The Daylight match summary, and the column layout the themed summaries share. */
import { toDate } from '../shared/format.js';
import { drawCoverPhoto, drawCrest, photo } from './assets.js';
import { drawText, linearGradient, polygon, drawBox } from './canvas.js';

const title = (info) =>
  info.headline ? info.headline.toUpperCase() : `${info.week.split(' • ')[0].toUpperCase()}`;
export const longDate = (info) =>
  toDate(info.date).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/** Background colour, or the user's photo under a tint of that colour. */
function backdrop(ctx, width, height, colors, rgb) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, colors);
  ctx.fillRect(0, 0, width, height);
  if (!photo.image) return;
  drawCoverPhoto(ctx, height);
  ctx.fillStyle = `rgba(${rgb},${0.75 * (1 - photo.transparency)})`;
  ctx.fillRect(0, 0, width, height);
}

/** "3 - 1", or "VS" for a match that has not been played. */
export const scoreOf = (match, dash = ' - ') =>
  match.homeScore === undefined ? 'VS' : `${match.homeScore}${dash}${match.awayScore}`;

/**
 * Shares the space below the header between the matches, two columns when there are many.
 * draw(match) paints one match into a box `cell` wide with its top left at 0,0.
 */
export function layout(ctx, info, { width, top, bottom, cell, base, line, columns: fixed }, draw) {
  ctx.font = "700 28px 'Barlow Condensed', sans-serif";
  const wrap = (list) =>
    list.reduce((lines, name) => {
      const last = lines.at(-1);
      const joined = last ? `${last}, ${name}` : name;
      if (last && ctx.measureText(joined).width > cell / 2 - 50) lines.push(name);
      else if (last) lines[lines.length - 1] = joined;
      else lines.push(name);
      return lines;
    }, []);
  const rows = info.matches.map((match) => ({
    ...match,
    homeLines: wrap(match.homeGoals),
    awayLines: wrap(match.awayGoals),
  }));
  const size = (match) => base + Math.max(match.homeLines.length, match.awayLines.length) * line;
  const columns = fixed || (rows.length > 8 ? 2 : 1);
  const perColumn = Math.ceil(rows.length / columns);
  const groups = Array.from({ length: columns }, (_, i) =>
    rows.slice(i * perColumn, (i + 1) * perColumn),
  );
  const need = Math.max(...groups.map((group) => group.reduce((sum, m) => sum + size(m), 0)));
  const room = bottom - top;
  const scale = Math.min(width / columns / cell, room / need, 1);
  const gap = Math.max(0, room - need * scale) / (perColumn + 1);
  groups.forEach((group, column) => {
    let y = top + gap;
    for (const match of group) {
      ctx.save();
      ctx.translate((width / columns) * (column + 0.5) - (cell * scale) / 2, y);
      ctx.scale(scale, scale);
      draw(match, size(match));
      ctx.restore();
      y += size(match) * scale + gap;
    }
  });
}

export function scorerLines(ctx, lines, x, y, align, color) {
  lines.forEach((text, n) =>
    drawText(ctx, text, x, y + n * 30, 28, {
      font: 'condensed',
      weight: 700,
      align,
      color,
      maxWidth: 460,
    }),
  );
}

/** Light TV-style results board: one white card per match. */
export function paintScoreboard(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, width, height, ['#f4f6fb', '#dfe4f1'], '238,241,248');
  polygon(
    ctx,
    [
      [0, 0],
      [width, 0],
      [width, safeTop + 190],
      [0, safeTop + 240],
    ],
    '#0b1d4a',
  );
  ctx.fillStyle = '#ff4d2e';
  ctx.fillRect(0, height - 18, width, 18);
  drawCrest(ctx, 'program', 955, safeTop + 105, 140);
  drawText(ctx, info.isSchedule ? 'MATCH SCHEDULE' : 'FULL TIME', 60, safeTop + 62, 36, {
    font: 'condensed',
    weight: 700,
    align: 'left',
    color: '#ff8a70',
    letterSpacing: 8,
  });
  drawText(ctx, title(info), 60, safeTop + 140, 90, {
    font: 'condensed',
    weight: 900,
    align: 'left',
    maxWidth: 780,
  });
  drawText(ctx, longDate(info).toUpperCase(), 60, safeTop + 180, 30, {
    font: 'condensed',
    weight: 700,
    align: 'left',
    maxWidth: 780,
  });
  const box = {
    width,
    top: safeTop + 240,
    bottom: height - safeBottom - 30,
    cell: 1000,
    base: 112,
    line: 30,
  };
  layout(ctx, info, box, (match, tall) => {
    drawBox(ctx, 0, 0, 1000, tall - 10, '#fff', '#d5dbeb', 3);
    drawCrest(ctx, match.home, 62, 52, 76);
    drawCrest(ctx, match.away, 938, 52, 76);
    const name = { font: 'condensed', weight: 900, color: '#101426', maxWidth: 270 };
    drawText(ctx, match.homeName.toUpperCase(), 120, 70, 50, { ...name, align: 'left' });
    drawText(ctx, match.awayName.toUpperCase(), 880, 70, 50, { ...name, align: 'right' });
    drawBox(ctx, 405, 14, 190, 76, '#0b1d4a');
    drawText(ctx, scoreOf(match), 500, 72, 60, {
      font: 'condensed',
      weight: 900,
      maxWidth: 170,
    });
    scorerLines(ctx, match.homeLines, 30, 124, 'left', '#4a5270');
    scorerLines(ctx, match.awayLines, 970, 124, 'right', '#4a5270');
  });
}
