/* Two more looks for the match summary, beside the original full-time poster. */
import { toDate } from '../shared/format.js';
import { drawCoverPhoto, drawCrest, photo } from './assets.js';
import { drawText, football, linearGradient, polygon, roundRect } from './canvas.js';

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
function paintScoreboard(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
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
  drawText(ctx, 'FULL TIME', 60, safeTop + 62, 36, {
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
    roundRect(ctx, 0, 0, 1000, tall - 10, 22, '#fff', '#d5dbeb', 3);
    drawCrest(ctx, match.home, 62, 52, 76);
    drawCrest(ctx, match.away, 938, 52, 76);
    const name = { font: 'condensed', weight: 900, color: '#101426', maxWidth: 270 };
    drawText(ctx, match.homeName.toUpperCase(), 120, 70, 50, { ...name, align: 'left' });
    drawText(ctx, match.awayName.toUpperCase(), 880, 70, 50, { ...name, align: 'right' });
    roundRect(ctx, 405, 14, 190, 76, 14, '#0b1d4a');
    drawText(ctx, `${match.homeScore} - ${match.awayScore}`, 500, 72, 60, {
      font: 'condensed',
      weight: 900,
      maxWidth: 170,
    });
    scorerLines(ctx, match.homeLines, 30, 124, 'left', '#4a5270');
    scorerLines(ctx, match.awayLines, 970, 124, 'right', '#4a5270');
  });
}

/** Night match on the pitch: big scores over dark green grass. */
function paintPitch(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) {
    backdrop(ctx, width, height, ['#0d5c36', '#062a1b'], '6,42,27');
    ctx.fillStyle = 'rgba(255,255,255,.035)';
    for (let y = 0; y < height; y += 240) ctx.fillRect(0, y, width, 120);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 5;
    ctx.strokeRect(30, 30, width - 60, height - 60);
    ctx.beginPath();
    ctx.moveTo(30, height / 2);
    ctx.lineTo(width - 30, height / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 170, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawCrest(ctx, 'program', 540, safeTop + 100, 130);
  football(ctx, 150, safeTop + 105, 46);
  football(ctx, 930, safeTop + 105, 46);
  drawText(ctx, title(info), 540, safeTop + 248, 92, { maxWidth: 900, letterSpacing: 3 });
  drawText(ctx, `FULL TIME • ${longDate(info).toUpperCase()}`, 540, safeTop + 292, 30, {
    font: 'condensed',
    weight: 700,
    color: '#ffd21f',
    letterSpacing: 3,
  });
  const box = {
    width,
    top: safeTop + 305,
    bottom: height - safeBottom - 45,
    cell: 1000,
    base: 118,
    line: 30,
  };
  layout(ctx, info, box, (match, tall) => {
    roundRect(ctx, 0, 0, 1000, tall - 10, 54, 'rgba(3,20,13,.82)', 'rgba(255,255,255,.22)', 3);
    drawCrest(ctx, match.home, 70, 54, 80);
    drawCrest(ctx, match.away, 930, 54, 80);
    const name = { font: 'condensed', weight: 900, maxWidth: 230 };
    drawText(ctx, match.homeName.toUpperCase(), 130, 72, 48, { ...name, align: 'left' });
    drawText(ctx, match.awayName.toUpperCase(), 870, 72, 48, { ...name, align: 'right' });
    drawText(ctx, match.homeScore, 420, 86, 86, { color: '#ffd21f' });
    drawText(ctx, ':', 500, 78, 60);
    drawText(ctx, match.awayScore, 580, 86, 86, { color: '#ffd21f' });
    scorerLines(ctx, match.homeLines, 45, 124, 'left', '#cfe9dc');
    scorerLines(ctx, match.awayLines, 955, 124, 'right', '#cfe9dc');
  });
}

export const SUMMARY_DESIGNS = {
  scoreboard: { label: 'Scoreboard', draw: paintScoreboard },
  pitch: { label: 'Pitch', draw: paintPitch },
};
