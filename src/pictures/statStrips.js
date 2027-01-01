/* A player's goals, assists and clean sheets along the foot of a frame, in that frame's
   own style. Each entry draws one stat centred on (x, y), about 270 wide and 110 tall.
   A new frame needs an entry here under the same key. */
import { cardBadge } from './themes/card/frame.js';
import { HERO, DARK } from './themes/card/palettes.js';
import { jpnBadge } from './themes/jpn/frame.js';
import { pecelBadge } from './themes/pecel/frame.js';
import { wc02Badge } from './themes/wc02/frame.js';
import { drawText, polygon, drawBox, star } from './canvas.js';

const WIDTH = 1080;
const PITCH = 300;
const NAVY = '#0b1238';
const INK = '#111';
const CREAM = '#fff6e4';

/** Number and label side by side, centred as one unit. */
const caption = (badge) => `${badge.value} ${badge.label.toUpperCase()}`;

const STRIPS = {
  jpn: jpnBadge,
  pecel: pecelBadge,
  wc02: wc02Badge,
  hero: cardBadge(HERO),
  dark: cardBadge(DARK),
  /* black menu boxes with the yellow cursor */
  psx(ctx, { badge, x, y }) {
    drawBox(ctx, x - 135, y - 44, 270, 88, '#0a0d14', '#ffd83b', 5);
    drawText(ctx, caption(badge), x, y + 15, 40, { font: 'pixel', maxWidth: 240 });
  },
  /* white pills with the green edge */
  pl(ctx, { badge, x, y }) {
    drawBox(ctx, x - 135, y - 44, 270, 88, '#fff', '#8ee08e', 4);
    const options = { font: 'rounded', weight: 800, color: '#2d0b3a', maxWidth: 240 };
    drawText(ctx, caption(badge), x, y + 15, 42, options);
  },
  /* the poster's slanted purple plaques */
  royal(ctx, { badge, x, y }) {
    const plaque = [
      [x - 120, y - 44],
      [x + 138, y - 44],
      [x + 120, y + 44],
      [x - 138, y + 44],
    ];
    polygon(ctx, plaque, '#8c2fb8');
    drawText(ctx, caption(badge), x, y + 17, 46, { maxWidth: 230 });
  },
  /* white scoreboard cards */
  daylight(ctx, { badge, x, y }) {
    drawBox(ctx, x - 135, y - 46, 270, 94, '#fff', '#c5cde2', 4);
    drawText(ctx, caption(badge), x, y + 17, 46, { color: '#0b1d4a', maxWidth: 240 });
  },
  we(ctx, { badge, x, y }) {
    drawBox(ctx, x - 140, y - 40, 280, 80, '#e4e5e8', '#2b2e36', 4);
    const style = { font: 'menu', color: '#16181d' };
    drawText(ctx, badge.label, x - 120, y + 10, 26, { ...style, align: 'left', maxWidth: 180 });
    drawText(ctx, badge.value, x + 118, y + 14, 38, { ...style, weight: 700, align: 'right' });
  },
  night(ctx, { badge, x, y }) {
    drawBox(ctx, x - 135, y - 46, 270, 96, '#1f37f0');
    drawText(ctx, caption(badge), x, y + 18, 52, {
      font: 'condensed',
      weight: 900,
      maxWidth: 240,
    });
  },
  /* broadcast scoreboard: big figures split by thin rules */
  matchday(ctx, { badge, index, x, y, info }) {
    drawText(ctx, badge.value, x, y + 16, 88, { font: 'condensed', weight: 900 });
    drawText(ctx, badge.label.toUpperCase(), x, y + 52, 30, {
      font: 'condensed',
      weight: 700,
      letterSpacing: 4,
      maxWidth: 260,
    });
    ctx.fillStyle = info.accent;
    ctx.fillRect(x - 45, y + 62, 90, 7);
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    if (index) ctx.fillRect(x - PITCH / 2 - 1, y - 45, 3, 100);
  },
  /* glowing tubes */
  neon(ctx, { badge, x, y, info }) {
    ctx.save();
    ctx.shadowColor = info.accent;
    ctx.shadowBlur = 24;
    drawBox(ctx, x - 135, y - 42, 270, 88, 'rgba(3,8,30,.88)', info.accent, 7);
    ctx.restore();
    drawText(ctx, caption(badge), x, y + 17, 46, { glow: info.accent, maxWidth: 230 });
  },
  /* collectable stickers, slightly crooked */
  album(ctx, { badge, index, x, y, info }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(index % 2 ? 0.05 : -0.05);
    drawBox(ctx, -125, -58, 250, 122, '#fff', '#14213d', 5);
    drawBox(ctx, -113, 16, 226, 36, info.accent);
    drawText(ctx, badge.value, 0, 8, 64, { color: '#14213d' });
    drawText(ctx, badge.label.toUpperCase(), 0, 43, 27, {
      font: 'condensed',
      weight: 700,
      color: info.ink,
      maxWidth: 210,
    });
    ctx.restore();
  },
  /* paper notes held by tape */
  scrapbook(ctx, { badge, index, x, y }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(index % 2 ? -0.035 : 0.04);
    polygon(
      ctx,
      [
        [-130, -44],
        [-40, -52],
        [60, -43],
        [128, -50],
        [133, 52],
        [30, 46],
        [-60, 55],
        [-126, 47],
      ],
      '#fdfbf4',
      'rgba(27,35,64,.35)',
      3,
    );
    ctx.fillStyle = 'rgba(255,226,120,.9)';
    ctx.fillRect(-48, -62, 96, 26);
    drawText(ctx, `${badge.value} ${badge.label}`, 0, 20, 44, {
      font: 'hand',
      color: '#1b2340',
      maxWidth: 230,
    });
    ctx.restore();
  },
  /* shouting comic bursts */
  comic(ctx, { badge, index, x, y }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(index % 2 ? 0.07 : -0.07);
    /* stretched sideways so a long label such as CLEAN SHEETS fits inside */
    ctx.save();
    ctx.scale(1.9, 1);
    star(ctx, 0, 0, 62, index % 2 ? '#fff' : '#ffe13b', INK, 8, 18, 0.82);
    ctx.restore();
    drawText(ctx, badge.value, 0, 4, 56, {
      font: 'comic',
      color: '#e8232f',
      stroke: INK,
      strokeWidth: 9,
    });
    drawText(ctx, badge.label.toUpperCase(), 0, 38, 27, {
      font: 'comic',
      color: INK,
      maxWidth: 140,
    });
    ctx.restore();
  },
  /* spray-painted tags on a ripped black strip */
  street(ctx, { badge, x, y, info }) {
    polygon(
      ctx,
      [
        [x - 138, y - 34],
        [x - 20, y - 46],
        [x + 138, y - 30],
        [x + 128, y + 40],
        [x + 10, y + 34],
        [x - 132, y + 46],
      ],
      '#101014',
    );
    drawText(ctx, caption(badge), x, y + 16, 52, { maxWidth: 240 });
    ctx.strokeStyle = info.accent;
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x - 105, y + 44);
    ctx.quadraticCurveTo(x, y + 26, x + 108, y + 38);
    ctx.stroke();
  },
  /* dabs of cream paint */
  paint(ctx, { badge, index, x, y, info }) {
    ctx.fillStyle = info.accent;
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 6, 126, 58, index % 2 ? 0.08 : -0.1, 0, 7);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(x, y, 122, 54, index % 2 ? -0.07 : 0.06, 0, 7);
    ctx.fill();
    drawText(ctx, `${badge.value} ${badge.label}`, x, y + 15, 40, {
      font: 'hand',
      color: NAVY,
      maxWidth: 210,
    });
  },
  /* cut gems */
  shatter(ctx, { badge, x, y, info }) {
    const gem = [
      [x - 135, y],
      [x - 90, y - 56],
      [x + 90, y - 56],
      [x + 135, y],
      [x + 90, y + 56],
      [x - 90, y + 56],
    ];
    polygon(ctx, gem, NAVY, CREAM, 7);
    polygon(ctx, [gem[0], gem[1], gem[2], gem[3]], 'rgba(255,255,255,.13)');
    drawText(ctx, badge.value, x, y + 14, 72, { glow: info.accent });
    drawText(ctx, badge.label.toUpperCase(), x, y + 44, 28, {
      color: CREAM,
      letterSpacing: 3,
      maxWidth: 210,
    });
  },
};

export const STRIP_HEIGHT = 150;

export function paintStatStrip(ctx, design, badges, info, centerY) {
  const draw = STRIPS[design] || STRIPS.matchday;
  badges.forEach((badge, index) => {
    const x = WIDTH / 2 + (index - (badges.length - 1) / 2) * PITCH;
    draw(ctx, { badge, index, x, y: centerY, info });
  });
}
