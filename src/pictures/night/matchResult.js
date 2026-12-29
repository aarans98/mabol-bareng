/* One match over the user's photo: framed, with a score bar and the scorers underneath. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { fade, roundRect } from '../canvas.js';
import { COLORS, backdrop, border, brand, text } from './theme.js';

/** "Andi, Andi" reads better as "Andi ×2". */
function counted(names) {
  const times = new Map();
  for (const name of names) times.set(name, (times.get(name) || 0) + 1);
  return [...times].map(([name, n]) => (n > 1 ? `${name} ×${n}` : name));
}

function background(ctx, height) {
  if (!photo.image) return backdrop(ctx, height);
  drawCoverPhoto(ctx, height);
}

export function paintMatchResult(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const { match } = info;
  if (!isFrameOnly) background(ctx, height);
  fade(ctx, height - 700 - safeBottom, height, '3,3,70');
  border(ctx, width, height);
  brand(ctx);

  const sides = [match.homeGoals, match.awayGoals].map(counted);
  const lines = Math.max(1, ...sides.map((list) => list.length));
  const step = Math.min(46, 190 / lines);
  const bar = height - safeBottom - 125 - lines * step - 210;
  roundRect(ctx, 370, bar - 80, 340, 82, [12, 12, 0, 0], '#0a0e6e');
  text(ctx, 'RESULT', 540, bar - 20, 58, { font: 'condensed', weight: 900 });
  ctx.fillStyle = COLORS.blue;
  ctx.fillRect(60, bar, 960, 210);
  ctx.fillStyle = '#0a0e6e';
  ctx.fillRect(300, bar, 480, 210);
  ctx.fillStyle = COLORS.line;
  ctx.fillRect(538, bar + 45, 4, 120);
  drawCrest(ctx, match.home, 180, bar + 105, 160);
  drawCrest(ctx, match.away, 900, bar + 105, 160);
  [match.homeScore, match.awayScore].forEach((score, i) =>
    text(ctx, score, 420 + i * 240, bar + 165, 170, { font: 'condensed', weight: 900 }),
  );
  sides.forEach((list, i) =>
    list.forEach((name, n) =>
      text(ctx, name.toUpperCase(), 300 + i * 480, bar + 262 + n * step, step * 0.85, {
        maxWidth: 440,
      }),
    ),
  );
  text(ctx, info.week.toUpperCase(), 540, height - safeBottom - 55, 28, {
    color: COLORS.cyan,
    letterSpacing: 4,
  });
}
