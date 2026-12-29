/* One picture with every result of a matchday, laid out like the community's full-time poster.
   info: { no, date, matches: [{ home, away, homeScore, awayScore, homeGoals, awayGoals }] } */
import { toDate } from '../shared/format.js';
import { drawCoverPhoto, drawCrest, photo } from './assets.js';
import { drawText, linearGradient } from './canvas.js';

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function paintBackdrop(ctx, width, height) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, ['#15127a', '#0d0a52']);
  ctx.fillRect(0, 0, width, height);
  if (photo.image) {
    drawCoverPhoto(ctx, height);
    ctx.fillStyle = `rgba(13,10,82,${0.72 * (1 - photo.transparency)})`;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.strokeStyle = 'rgba(190,80,230,.4)';
  ctx.lineWidth = 3;
  for (const [ox, oy, dx, dy] of [
    [0, 0, 1, 1],
    [width, 0, -1, 1],
    [0, height, 1, -1],
    [width, height, -1, -1],
  ])
    for (let n = 0; n < 6; n++) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + dy * (70 + n * 26));
      ctx.bezierCurveTo(
        ox + dx * 90,
        oy + dy * (20 + n * 30),
        ox + dx * (40 + n * 20),
        oy + dy * (110 + n * 8),
        ox + dx * (90 + n * 24),
        oy,
      );
      ctx.stroke();
    }
}

function paintHeader(ctx, info, safeTop) {
  const date = toDate(info.date),
    month = MONTHS_ID[date.getMonth()];
  drawCrest(ctx, 'program', 92, safeTop + 105, 130);
  drawText(ctx, 'FULL TIME', 540, safeTop + 55, 34, {
    font: 'condensed',
    weight: 700,
    letterSpacing: 10,
  });
  drawText(
    ctx,
    info.headline ? info.headline.toUpperCase() : `MATCH #${info.no} ${month.toUpperCase()}`,
    540,
    safeTop + 140,
    88,
    {
      font: 'condensed',
      weight: 900,
      letterSpacing: 4,
      maxWidth: 760,
    },
  );
  drawText(
    ctx,
    `${date.toLocaleDateString('en-GB', { weekday: 'long' })}, ${date.getDate()} ${month} ${date.getFullYear()}`,
    540,
    safeTop + 190,
    32,
    { font: 'condensed', weight: 700, letterSpacing: 4 },
  );
}

/** Where each match goes, and how much it is shrunk so that all of them fit. */
function placeMatches(ctx, info, width, height, safeTop, safeBottom) {
  /* scorers are listed under their own side, wrapped when the list is long */
  ctx.font = "700 28px 'Barlow Condensed', sans-serif";
  const wrap = (list) =>
    list.reduce((lines, s) => {
      const last = lines[lines.length - 1],
        join = last ? last + ', ' + s : s;
      if (last && ctx.measureText(join).width > 450) {
        lines[lines.length - 1] = last + ',';
        lines.push(s);
      } else if (last) lines[lines.length - 1] = join;
      else lines.push(s);
      return lines;
    }, []);
  const rows = info.matches.map((m) => ({
    ...m,
    homeLines: wrap(m.homeGoals),
    awayLines: wrap(m.awayGoals),
  }));
  const size = (m) => 112 + Math.max(m.homeLines.length, m.awayLines.length) * 32;
  /* a tournament has many matches, so they go in two columns */
  const columnCount = rows.length > 8 ? 2 : 1;
  const perColumn = Math.ceil(rows.length / columnCount);
  const columns = Array.from({ length: columnCount }, (_, i) =>
    rows.slice(i * perColumn, (i + 1) * perColumn),
  );
  const need = Math.max(...columns.map((column) => column.reduce((sum, m) => sum + size(m), 0)));
  const start = safeTop + 215;
  const room = height - safeBottom - 45 - start;
  const k = Math.min(1 / columnCount, room / need);
  const spare = Math.max(0, room - need * k) / (perColumn + 1);
  const placed = columns.flatMap((column, c) => {
    let y = start + spare;
    return column.map((m) => {
      const spot = { m, x: (width / columnCount) * (c + 0.5), y };
      y += size(m) * k + spare;
      return spot;
    });
  });
  return { placed, scale: k };
}

/** One match, drawn around x = 0 with its top at y = 0. */
function paintMatch(ctx, m) {
  const x0 = -540;
  for (const [pts] of [
    [
      [
        [85, 10],
        [475, 10],
        [450, 98],
        [60, 98],
      ],
    ],
    [
      [
        [605, 10],
        [995, 10],
        [1020, 98],
        [630, 98],
      ],
    ],
  ]) {
    ctx.beginPath();
    pts.forEach(([x, v], n) => ctx[n ? 'lineTo' : 'moveTo'](x0 + x, v));
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = '#8c2fb8';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 18;
    ctx.fill();
    ctx.stroke();
  }
  drawCrest(ctx, m.home, x0 + 110, 54, 86);
  drawCrest(ctx, m.away, x0 + 970, 54, 86);
  drawText(ctx, m.homeName.toUpperCase(), x0 + 275, 71, 46, {
    font: 'condensed',
    weight: 900,
    letterSpacing: 6,
    maxWidth: 220,
  });
  drawText(ctx, m.awayName.toUpperCase(), x0 + 805, 71, 46, {
    font: 'condensed',
    weight: 900,
    letterSpacing: 6,
    maxWidth: 220,
  });
  for (const [txt, x, r, size] of [
    [m.homeScore, 425, 30, 40],
    ['VS', 540, 38, 36],
    [m.awayScore, 655, 30, 40],
  ]) {
    ctx.beginPath();
    ctx.arc(x0 + x, 54, r, 0, 7);
    ctx.fillStyle = '#fff';
    ctx.fill();
    drawText(ctx, txt, x0 + x, 54 + size * 0.36, size, {
      font: 'condensed',
      weight: 900,
      color: '#15127a',
    });
  }
  m.homeLines.forEach((t, n) =>
    drawText(ctx, t, x0 + 60, 138 + n * 32, 28, {
      font: 'condensed',
      weight: 700,
      align: 'left',
      letterSpacing: 1,
      maxWidth: 470,
    }),
  );
  m.awayLines.forEach((t, n) =>
    drawText(ctx, t, x0 + 1020, 138 + n * 32, 28, {
      font: 'condensed',
      weight: 700,
      align: 'right',
      letterSpacing: 1,
      maxWidth: 470,
    }),
  );
}

/* one picture with every result of the matchday, laid out like the community's full-time poster */
export function paintSummary(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) paintBackdrop(ctx, width, height);
  paintHeader(ctx, info, safeTop);
  const { placed, scale } = placeMatches(ctx, info, width, height, safeTop, safeBottom);
  for (const { m, x, y } of placed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    paintMatch(ctx, m);
    ctx.restore();
  }
}
