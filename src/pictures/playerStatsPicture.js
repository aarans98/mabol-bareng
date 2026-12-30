/* A player's numbers over their photo, in several designs.
   info: { name, role, season, tiles: [[value, label]], seasons: [[year, stats]] } */
import { drawCrest, photo } from './assets.js';
import { drawText, linearGradient, drawBox } from './canvas.js';
import { NIGHT_PLAYER_CARD } from './night/playerCard.js';
import { WE_PLAYER_CARD } from './we/playerCard.js';
import { THEMED_CARDS, inOrder } from './themes/index.js';

export const STATS_DESIGNS = {
  ...inOrder(NIGHT_PLAYER_CARD, WE_PLAYER_CARD, THEMED_CARDS),
  classic: {
    label: 'Classic',
    draw(ctx, width, height, info, safeTop, safeBottom, showBadge) {
      const rows = info.seasons.length,
        ph = 330 + (rows ? 60 + rows * 48 : 0),
        y0 = height - safeBottom - ph - 30;
      ctx.fillStyle = linearGradient(ctx, 0, y0 - 420, 0, y0 + 60, [
        'rgba(6,11,31,0)',
        'rgba(6,11,31,.94)',
      ]);
      ctx.fillRect(0, y0 - 420, width, 480);
      ctx.fillStyle = 'rgba(6,11,31,.94)';
      ctx.fillRect(0, y0 + 60, width, height - y0 - 60);
      ctx.fillStyle = '#ff4d2e';
      ctx.fillRect(0, 0, width, 18);
      ctx.fillRect(0, height - 18, width, 18);
      if (showBadge) drawCrest(ctx, 'program', 955, safeTop + 125, 160);
      drawText(ctx, info.name.toUpperCase(), 60, y0 - 70, 130, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        maxWidth: 960,
      });
      drawText(
        ctx,
        `${info.role.toUpperCase()}  •  ${info.season.toUpperCase()}`,
        62,
        y0 - 20,
        36,
        {
          font: 'condensed',
          weight: 700,
          align: 'left',
          color: '#ff8a70',
          letterSpacing: 4,
          maxWidth: 960,
        },
      );
      info.tiles.forEach(([v, label], n) => {
        const x = 60 + (n % 3) * 325,
          y = y0 + 10 + Math.floor(n / 3) * 150;
        drawBox(ctx, x, y, 310, 136, 'rgba(255,255,255,.1)');
        drawText(ctx, v, x + 155, y + 88, 90, { font: 'condensed', weight: 900, maxWidth: 280 });
        drawText(ctx, label.toUpperCase(), x + 155, y + 122, 28, {
          font: 'condensed',
          weight: 700,
          color: '#aeb8d6',
          letterSpacing: 2,
          maxWidth: 290,
        });
      });
      if (rows) {
        let y = y0 + 345;
        const cols = [
            [470, 'MATCHES'],
            [650, 'GOALS'],
            [810, 'ASSISTS'],
            [960, 'WINS'],
          ],
          head = { font: 'condensed', weight: 700, color: '#aeb8d6', letterSpacing: 2 };
        drawText(ctx, 'SEASON', 60, y, 28, { ...head, align: 'left' });
        cols.forEach(([x, t]) => drawText(ctx, t, x, y, 28, head));
        for (const [year, r] of info.seasons) {
          y += 48;
          drawText(ctx, year, 60, y, 40, { font: 'condensed', weight: 900, align: 'left' });
          [r.played, r.goals, r.assists, r.wins].forEach((v, n) =>
            drawText(ctx, v, cols[n][0], y, 40, { font: 'condensed', weight: 700 }),
          );
        }
      }
    },
  },
  /* white sheet with the numbers as a simple list */
  clean: {
    label: 'Clean',
    draw(ctx, width, height, info, safeTop, safeBottom, showBadge) {
      const y0 = height - safeBottom - 560;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.rect(30, y0, 1020, height - y0 - 30);
      ctx.fill();
      ctx.fillStyle = '#ff4d2e';
      ctx.fillRect(80, y0 + 44, 110, 10);
      drawText(ctx, info.name.toUpperCase(), 80, y0 + 170, 120, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        color: '#0b1d4a',
        maxWidth: 920,
      });
      drawText(ctx, `${info.role}  •  ${info.season}`.toUpperCase(), 82, y0 + 218, 32, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        color: '#67708c',
        letterSpacing: 3,
        maxWidth: 920,
      });
      info.tiles.forEach(([v, label], n) => {
        const x = n < 3 ? 80 : 570,
          y = y0 + 310 + (n % 3) * 92;
        ctx.fillStyle = '#e3e7f1';
        ctx.fillRect(x, y + 22, 430, 3);
        drawText(ctx, label.toUpperCase(), x, y, 34, {
          font: 'condensed',
          weight: 700,
          align: 'left',
          color: '#67708c',
          letterSpacing: 2,
          maxWidth: 300,
        });
        drawText(ctx, v, x + 430, y + 4, 68, {
          font: 'condensed',
          weight: 900,
          align: 'right',
          color: '#0b1d4a',
          maxWidth: 130,
        });
      });
      if (showBadge) drawCrest(ctx, 'program', 930, y0, 190);
    },
  },
  /* one huge goal count, the rest in a strip */
  spotlight: {
    label: 'Big number',
    draw(ctx, width, height, info, safeTop, safeBottom, showBadge) {
      const y = height - safeBottom;
      ctx.fillStyle = linearGradient(ctx, 0, y - 760, 0, y - 80, [
        'rgba(120,8,20,0)',
        'rgba(120,8,20,.95)',
      ]);
      ctx.fillRect(0, y - 760, width, 680);
      ctx.fillStyle = 'rgba(120,8,20,.95)';
      ctx.fillRect(0, y - 80, width, height - y + 80);
      const [goals, ...rest] = [
        info.tiles[1],
        info.tiles[0],
        info.tiles[2],
        info.tiles[3],
        info.tiles[4],
        info.tiles[5],
      ];
      drawText(ctx, goals[0], 50, y - 245, 330, {
        font: 'tall',
        align: 'left',
        color: '#ffd21f',
        maxWidth: 420,
      });
      drawText(ctx, 'GOALS', 58, y - 190, 56, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        letterSpacing: 10,
      });
      drawText(ctx, info.name.toUpperCase(), 1025, y - 300, 120, {
        font: 'condensed',
        weight: 900,
        align: 'right',
        maxWidth: 540,
      });
      drawText(ctx, info.season.toUpperCase(), 1025, y - 245, 36, {
        font: 'condensed',
        weight: 700,
        align: 'right',
        color: '#ffc9c2',
        letterSpacing: 3,
        maxWidth: 540,
      });
      rest.forEach(([v, label], n) => {
        const x = 136 + n * 202;
        drawText(ctx, v, x, y - 75, 72, { font: 'condensed', weight: 900, maxWidth: 180 });
        drawText(ctx, label.toUpperCase(), x, y - 35, 24, {
          font: 'condensed',
          weight: 700,
          color: '#ffc9c2',
          letterSpacing: 1,
          maxWidth: 192,
        });
      });
      if (showBadge) drawCrest(ctx, 'program', 125, safeTop + 125, 160);
    },
  },
  /* numbers stacked down the side, photo stays clear */
  side: {
    label: 'Side bar',
    draw(ctx, width, height, info, safeTop, safeBottom, showBadge) {
      ctx.fillStyle = 'rgba(8,14,38,.86)';
      ctx.fillRect(0, 0, 285, height);
      ctx.fillStyle = '#ff4d2e';
      ctx.fillRect(285, 0, 10, height);
      if (showBadge) drawCrest(ctx, 'program', 142, safeTop + 135, 200);
      const start = safeTop + 275,
        gap = (height - safeBottom - 40 - start) / 6;
      info.tiles.forEach(([v, label], n) => {
        const y = start + n * gap + gap * 0.55;
        drawText(ctx, v, 142, y, Math.min(120, gap * 0.66), {
          font: 'condensed',
          weight: 900,
          maxWidth: 240,
        });
        drawText(ctx, label.toUpperCase(), 142, y + 42, 28, {
          font: 'condensed',
          weight: 700,
          color: '#aeb8d6',
          letterSpacing: 2,
          maxWidth: 250,
        });
      });
      const y = height - safeBottom;
      ctx.fillStyle = linearGradient(ctx, 0, y - 330, 0, y, [
        'rgba(8,14,38,0)',
        'rgba(8,14,38,.9)',
      ]);
      ctx.fillRect(295, y - 330, width - 295, 330 + safeBottom);
      drawText(ctx, info.name.toUpperCase(), 335, y - 110, 150, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        maxWidth: 700,
      });
      drawText(ctx, `${info.role}  •  ${info.season}`.toUpperCase(), 338, y - 52, 36, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        color: '#ff8a70',
        letterSpacing: 3,
        maxWidth: 700,
      });
    },
  },
};

export function paintPlayerStats(
  ctx,
  width,
  height,
  info,
  designKey,
  safeTop,
  safeBottom,
  isFrameOnly,
) {
  /* the big crest stands in for the photo until there is one */
  if (!photo.image && !isFrameOnly) {
    drawCrest(ctx, 'program', 540, safeTop + (height - safeTop - safeBottom) * 0.3, 380);
  }
  const design = STATS_DESIGNS[designKey] || STATS_DESIGNS.night;
  design.draw(ctx, width, height, info, safeTop, safeBottom, photo.image || isFrameOnly);
}
