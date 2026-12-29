/* The monthly table or the champion squad, drawn on top of a frame. */
import { goalDifference } from '../domain/standings.js';
import { drawText, roundRect } from './canvas.js';

export function paintPanel(ctx, info, safeTop) {
  if (info.table) {
    const x = 110,
      y = safeTop + 250,
      rowH = info.table.length > 4 ? 72 : 92,
      cols = [
        ['P', 470],
        ['W', 533],
        ['D', 596],
        ['L', 659],
        ['GF', 726],
        ['GA', 793],
        ['GD', 860],
        ['PTS', 928],
      ];
    roundRect(
      ctx,
      x,
      y,
      860,
      70 + rowH * info.table.length,
      26,
      'rgba(6,10,26,.78)',
      'rgba(255,255,255,.35)',
      3,
    );
    cols.forEach(([k, cx]) =>
      drawText(ctx, k, cx, y + 52, 34, { font: 'condensed', weight: 700, color: '#aeb8d6' }),
    );
    info.table.forEach((r, n) => {
      const cy = y + 132 + n * rowH;
      ctx.fillStyle = r.accent;
      ctx.beginPath();
      ctx.arc(x + 50, cy - 17, 19, 0, 7);
      ctx.fill();
      drawText(ctx, r.name.toUpperCase(), x + 90, cy, 54, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        maxWidth: 220,
      });
      [
        r.played,
        r.won,
        r.drawn,
        r.lost,
        r.goalsFor,
        r.goalsAgainst,
        (r.goalsFor > r.goalsAgainst ? '+' : '') + goalDifference(r),
        r.points,
      ].forEach((v, k) =>
        drawText(ctx, v, cols[k][1], cy, k === 7 ? 60 : 44, {
          font: 'condensed',
          weight: k === 7 ? 900 : 700,
          color: k === 7 ? '#ffd21f' : '#fff',
        }),
      );
    });
  } else if (info.squad) {
    const half = Math.ceil(info.squad.length / 2),
      y = safeTop + 250;
    roundRect(ctx, 130, y, 820, 120, 22, 'rgba(6,10,26,.66)');
    [info.squad.slice(0, half), info.squad.slice(half)].forEach((row, n) =>
      drawText(ctx, row.join('  •  ').toUpperCase(), 540, y + 50 + n * 48, 38, {
        font: 'condensed',
        weight: 700,
        maxWidth: 780,
      }),
    );
  }
}
