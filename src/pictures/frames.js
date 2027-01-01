/* See-through overlays stacked on the user's photo: decoration stays at the edges.
   To add a design: { label, draw(ctx, width, height, info, safeTop, safeBottom) }.
   safeTop and safeBottom keep text clear of Instagram's story buttons.
   info: { kicker, name, team, hero, heroLabel, week } */
import { cardFrame } from './themes/card/frame.js';
import { HERO, DARK } from './themes/card/palettes.js';
import { ART_FRAMES } from './artFrames.js';
import { NIGHT_FRAME } from './night/frame.js';
import { WE_FRAME } from './we/frame.js';
import { ORIGINAL_FRAMES } from './themes/frames.js';
import { JPN_FRAME } from './themes/jpn/frame.js';
import { PECEL_FRAME } from './themes/pecel/frame.js';
import { PL_FRAME } from './themes/pl/frame.js';
import { PSX_FRAME } from './themes/psx/frame.js';
import { WC02_FRAME } from './themes/wc02/frame.js';
import { drawCrest } from './assets.js';
import { drawText, fade, football, polygon, drawBox, seededRandom, star } from './canvas.js';

const teamLine = (info) => `${info.teamTitle.toUpperCase()}  •  ${info.week.toUpperCase()}`;

export const FRAMES = {
  ...ORIGINAL_FRAMES,
  night: NIGHT_FRAME,
  we: WE_FRAME,
  psx: PSX_FRAME,
  wc02: WC02_FRAME,
  hero: cardFrame(HERO),
  dark: cardFrame(DARK),
  pl: PL_FRAME,
  jpn: JPN_FRAME,
  pecel: PECEL_FRAME,
  matchday: {
    label: 'Matchday',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        y = height - safeBottom;
      fade(ctx, 260 + safeTop, 0, '8,14,38');
      fade(ctx, height - 520 - safeBottom, height, '8,14,38');
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, width, 18);
      ctx.fillRect(0, height - 18, width, 18);
      ctx.font = "700 40px 'Barlow Condensed', sans-serif";
      const tag = Math.min(880, ctx.measureText(info.kicker).width + 60);
      ctx.fillStyle = '#fff';
      ctx.fillRect(60, safeTop + 60, tag, 72);
      drawText(ctx, info.kicker, 90, safeTop + 111, 40, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        color: '#0b1d4a',
        maxWidth: tag - 60,
      });
      drawText(ctx, 'LIGA PROGRAM SEHAT', 60, safeTop + 185, 32, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        letterSpacing: 6,
      });
      drawCrest(ctx, 'program', 955, safeTop + 125, 160);
      ctx.fillStyle = accent;
      ctx.fillRect(60, y - 330, 14, 210);
      drawText(ctx, info.name.toUpperCase(), 105, y - 190, 150, {
        font: 'condensed',
        weight: 900,
        align: 'left',
        maxWidth: 690,
      });
      drawText(ctx, info.teamTitle.toUpperCase(), 108, y - 128, 46, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        color: accent,
        letterSpacing: 4,
      });
      drawText(ctx, info.hero, 1020, y - 175, 210, {
        font: 'condensed',
        weight: 900,
        align: 'right',
        maxWidth: 200,
      });
      drawText(ctx, info.heroLabel, 1020, y - 125, 46, {
        font: 'condensed',
        weight: 700,
        align: 'right',
        letterSpacing: 3,
        maxWidth: 220,
      });
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(60, y - 95, 960, 3);
      drawText(ctx, info.week.toUpperCase(), 60, y - 45, 34, {
        font: 'condensed',
        weight: 700,
        align: 'left',
        letterSpacing: 3,
        maxWidth: 960,
      });
    },
  },
  neon: {
    label: 'Neon',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        y = height - safeBottom;
      fade(ctx, 300 + safeTop, 0, '3,8,30');
      fade(ctx, height - 430 - safeBottom, height, '3,8,30');
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 30;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      for (const [x, cy, dx, dy] of [
        [40, 40, 1, 1],
        [width - 40, 40, -1, 1],
        [40, height - 40, 1, -1],
        [width - 40, height - 40, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * 220, cy);
        ctx.lineTo(x, cy);
        ctx.lineTo(x, cy + dy * 220);
        ctx.stroke();
      }
      ctx.restore();
      drawText(ctx, info.kicker, 540, safeTop + 140, 68, {
        glow: accent,
        letterSpacing: 4,
        maxWidth: 860,
      });
      polygon(
        ctx,
        [
          [70, y - 255],
          [770, y - 255],
          [735, y - 125],
          [70, y - 125],
        ],
        accent,
      );
      drawText(ctx, info.name.toUpperCase(), 98, y - 150, 104, {
        align: 'left',
        color: info.ink,
        maxWidth: 610,
      });
      polygon(
        ctx,
        [
          [795, y - 330],
          [1010, y - 330],
          [1010, y - 110],
          [758, y - 110],
        ],
        'rgba(6,11,31,.85)',
        accent,
        7,
      );
      drawText(ctx, info.hero, 892, y - 190, 140, { glow: accent, maxWidth: 180 });
      drawText(ctx, info.heroLabel, 892, y - 135, 40, { color: accent, maxWidth: 200 });
      drawText(ctx, teamLine(info), 540, y - 60, 40, {
        font: 'condensed',
        weight: 700,
        letterSpacing: 4,
        maxWidth: 940,
      });
    },
  },
  album: {
    label: 'Sticker',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        y = height - safeBottom,
        cols = ['#0b1d4a', '#e8432e', '#f4a91f', '#1d8a63'];
      ctx.strokeStyle = '#fdf8ea';
      ctx.lineWidth = 44;
      drawBox(ctx, 22, 22, width - 44, height - 44, null, '#fdf8ea', 44);
      cols.forEach((col, k) => {
        polygon(
          ctx,
          [
            [0, 250 - k * 55],
            [250 - k * 55, 0],
            [298 - k * 55, 0],
            [0, 298 - k * 55],
          ],
          col,
        );
        polygon(
          ctx,
          [
            [width, height - 250 + k * 55],
            [width - 250 + k * 55, height],
            [width - 298 + k * 55, height],
            [width, height - 298 + k * 55],
          ],
          col,
        );
      });
      ctx.save();
      ctx.translate(560, safeTop + 125);
      ctx.rotate(-0.03);
      drawBox(ctx, -400, -55, 800, 100, '#14213d', '#fff', 6);
      drawText(ctx, info.kicker, 0, 20, 60, { maxWidth: 750, letterSpacing: 2 });
      ctx.restore();
      ctx.beginPath();
      ctx.arc(905, y - 330, 118, 0, 7);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      drawText(ctx, info.hero, 905, y - 312, 130, { color: info.ink, maxWidth: 190 });
      drawText(ctx, info.heroLabel, 905, y - 255, 36, {
        color: info.ink,
        maxWidth: 190,
      });
      drawBox(ctx, 90, y - 225, 900, 130, 'rgba(20,33,61,.94)', '#fff', 6);
      drawText(ctx, info.name.toUpperCase(), 540, y - 126, 104, { maxWidth: 840 });
      drawBox(ctx, 200, y - 82, 680, 54, accent);
      drawText(ctx, teamLine(info), 540, y - 45, 30, {
        font: 'condensed',
        weight: 700,
        color: info.ink,
        maxWidth: 640,
      });
      football(ctx, 135, y - 255, 70);
    },
  },
  scrapbook: {
    label: 'Scrapbook',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        y = height - safeBottom;
      ctx.strokeStyle = '#fdfbf4';
      ctx.lineWidth = 34;
      ctx.strokeRect(17, 17, width - 34, height - 34);
      for (const [x, cy, a] of [
        [70, 70, -0.75],
        [width - 70, 70, 0.75],
        [70, height - 70, 0.75],
        [width - 70, height - 70, -0.75],
      ]) {
        ctx.save();
        ctx.translate(x, cy);
        ctx.rotate(a);
        ctx.fillStyle = 'rgba(255,226,120,.85)';
        ctx.fillRect(-130, -34, 260, 68);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(540, safeTop + 130);
      ctx.rotate(0.025);
      ctx.fillStyle = accent;
      ctx.fillRect(-420, -50, 840, 96);
      drawText(ctx, info.kicker, 0, 20, 56, {
        font: 'hand',
        color: info.ink,
        maxWidth: 800,
      });
      ctx.restore();
      ctx.save();
      ctx.translate(540, y - 190);
      ctx.rotate(-0.04);
      drawText(ctx, info.name, 0, 0, 160, {
        font: 'hand',
        color: '#fff',
        stroke: '#1b2340',
        strokeWidth: 24,
        maxWidth: 760,
      });
      drawText(ctx, `${info.hero} ${info.heroLabel.toLowerCase()}!`, 0, 95, 76, {
        font: 'hand',
        color: '#ffd21f',
        stroke: '#1b2340',
        strokeWidth: 16,
        maxWidth: 760,
      });
      ctx.restore();
      drawText(ctx, teamLine(info), 540, y - 48, 38, {
        font: 'hand',
        color: '#fff',
        stroke: '#1b2340',
        strokeWidth: 10,
        maxWidth: 820,
      });
      [
        [105, y - 400, 44],
        [985, safeTop + 290, 38],
        [940, safeTop + 370, 20],
      ].forEach(([x, cy, r]) => star(ctx, x, cy, r, '#ffd21f', '#1b2340', 6));
      football(ctx, 950, y - 350, 66);
    },
  },
  comic: {
    label: 'Comic',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        y = height - safeBottom;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 52;
      ctx.strokeRect(20, 20, width - 40, height - 40);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 14;
      ctx.strokeRect(46, 46, width - 92, height - 92);
      ctx.fillStyle = '#ffe13b';
      for (const [ox, oy, dx, dy] of [
        [54, 54, 1, 1],
        [width - 54, height - 54, -1, -1],
      ])
        for (let a = 0; a < 9; a++)
          for (let k = 0; k < 9 - a; k++) {
            ctx.beginPath();
            ctx.arc(ox + dx * (14 + a * 30), oy + dy * (14 + k * 30), 13 - (a + k), 0, 7);
            ctx.fill();
          }
      ctx.save();
      ctx.translate(540, safeTop + 140);
      ctx.rotate(-0.045);
      drawText(ctx, info.kicker, 0, 20, 98, {
        font: 'comic',
        color: '#ffe13b',
        stroke: '#111',
        strokeWidth: 22,
        maxWidth: 940,
      });
      ctx.restore();
      ctx.save();
      ctx.translate(875, y - 360);
      ctx.rotate(0.14);
      star(ctx, 0, 0, 180, '#ffe13b', '#111', 11, 14, 0.72);
      drawText(ctx, info.hero, 0, 25, 160, {
        font: 'comic',
        color: '#e8232f',
        stroke: '#111',
        strokeWidth: 12,
        maxWidth: 200,
      });
      drawText(ctx, info.heroLabel, 0, 80, 52, { font: 'comic', color: '#111', maxWidth: 210 });
      ctx.restore();
      ctx.save();
      ctx.translate(520, y - 178);
      ctx.rotate(-0.04);
      polygon(
        ctx,
        [
          [-440, -95],
          [435, -75],
          [418, 70],
          [-425, 88],
        ],
        accent,
        '#111',
        14,
      );
      drawText(ctx, info.name.toUpperCase(), 0, 44, 136, {
        font: 'comic',
        stroke: '#111',
        strokeWidth: 18,
        maxWidth: 800,
      });
      ctx.restore();
      drawText(ctx, teamLine(info), 540, y - 36, 40, {
        font: 'comic',
        stroke: '#111',
        strokeWidth: 12,
        letterSpacing: 3,
        maxWidth: 900,
      });
    },
  },
  street: {
    label: 'Street',
    draw(ctx, width, height, info, safeTop, safeBottom) {
      const accent = info.accent,
        r = seededRandom(23),
        y = height - safeBottom;
      const torn = (top) => {
        const pts = top ? [[0, 0]] : [[0, height]];
        for (let x = 0; x <= width; x += 40)
          pts.push([x, top ? 22 + r() * 30 : height - 22 - r() * 30]);
        pts.push([width, top ? 0 : height]);
        polygon(ctx, pts, '#f4f1e8');
      };
      torn(true);
      torn(false);
      fade(ctx, height - 420 - safeBottom, height - 50, '10,10,14');
      ctx.fillStyle = accent;
      for (const [x, cy, s, n] of [
        [1040, safeTop + 90, 230, 260],
        [40, y - 360, 210, 240],
      ])
        for (let k = 0; k < n; k++) {
          const a = r() * 7,
            d = r() * r() * s;
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * d, cy + Math.sin(a) * d, 2 + r() * 9, 0, 7);
          ctx.fill();
        }
      ctx.save();
      ctx.translate(105, y - 350);
      ctx.rotate(-Math.PI / 2);
      drawText(ctx, info.kicker, 0, 0, 68, {
        align: 'left',
        color: '#fff',
        stroke: '#101014',
        strokeWidth: 14,
        maxWidth: height - safeTop - safeBottom - 470,
        letterSpacing: 3,
      });
      ctx.restore();
      ctx.save();
      ctx.translate(540, y - 215);
      ctx.rotate(-0.05);
      for (let k = 0; k < 6; k++) {
        ctx.strokeStyle = accent;
        ctx.lineCap = 'round';
        ctx.lineWidth = 36;
        ctx.beginPath();
        ctx.moveTo(-460 + r() * 60, -62 + k * 25);
        ctx.lineTo(440 + r() * 40, -62 + k * 25 + r() * 20 - 10);
        ctx.stroke();
      }
      drawText(ctx, info.name.toUpperCase(), 0, 56, 170, {
        color: info.ink,
        maxWidth: 820,
      });
      ctx.restore();
      drawText(ctx, `${info.hero} ${info.heroLabel}`, 60, y - 60, 92, {
        align: 'left',
        color: '#fff',
        maxWidth: 520,
      });
      drawText(ctx, info.teamTitle.toUpperCase(), 1020, y - 100, 50, {
        align: 'right',
        color: accent,
      });
      drawText(ctx, info.week.toUpperCase(), 1020, y - 55, 30, {
        font: 'condensed',
        weight: 700,
        align: 'right',
        maxWidth: 440,
      });
      football(ctx, 140, safeTop + 150, 62, '#f4f1e8', '#101014');
    },
  },
  ...ART_FRAMES,
};
