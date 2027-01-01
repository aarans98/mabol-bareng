/* The artwork: ribbon, torn streaks, dots and crosses. All shapes are our own. */
import { WIDTH, drawText, linearGradient, polygon, seededRandom } from '../../canvas.js';

export const words = (ctx, value, x, y, size, options = {}) =>
  drawText(ctx, value, x, y, size, { font: 'condensed', weight: 900, ...options });

/** The folded ribbon, drawn around y = 520. */
export function ribbon(ctx, palette, thickness, drop = 0) {
  ctx.save();
  ctx.translate(0, drop);
  ctx.beginPath();
  ctx.moveTo(110, 700);
  ctx.bezierCurveTo(300, 760, 330, 430, 520, 520);
  ctx.bezierCurveTo(640, 575, 690, 330, 800, 250);
  ctx.lineTo(760, 520);
  ctx.bezierCurveTo(800, 470, 880, 420, 980, 300);
  ctx.strokeStyle = linearGradient(ctx, 150, 700, 950, 250, palette.ribbon);
  ctx.lineWidth = thickness;
  ctx.stroke();
  ctx.restore();
}

/** A ragged band rising to the right. */
function torn(ctx, random, { y, depth, color }) {
  const edge = [];
  for (let x = 100; x <= 980; x += 22) edge.push([x, y - (x - 100) * 0.34 + random() * 26 - 13]);
  const under = [...edge].reverse().map(([x, top]) => [x, top + depth * (0.4 + random() * 0.9)]);
  polygon(ctx, [...edge, ...under], color);
}

function dots(ctx, color) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = color;
  for (let y = 190; y < 820; y += 20) {
    for (let x = 160 + ((y / 20) % 2) * 10; x < 560 - (y - 190) * 0.35; x += 20) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}

function crosses(ctx, random, color) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = color;
  for (let y = 215; y < 560; y += 34) {
    for (let x = 560 + (y % 68 ? 17 : 0); x < 920; x += 34) {
      if (random() <= (y - 215) / 420) continue;
      ctx.fillRect(x - 5, y - 1, 10, 2);
      ctx.fillRect(x - 1, y - 5, 2, 10);
    }
  }
  ctx.restore();
}

/** Everything behind the player when there is no photo yet. */
export function fullArt(ctx, palette) {
  const random = seededRandom(7);
  if (palette.isTorn) {
    dots(ctx, palette.line);
    torn(ctx, random, { y: 560, depth: 22, color: '#ef7a2a' });
    torn(ctx, random, { y: 600, depth: 60, color: `rgba(${palette.plate},.92)` });
    torn(ctx, random, { y: 880, depth: 14, color: '#ef7a2a' });
  } else crosses(ctx, random, palette.line);
  ribbon(ctx, palette, palette.isTorn ? 46 : 60);
  ribbon(ctx, palette, 5, 62);
}

/** The page behind a card or a table: a gradient with fine diagonal lines. */
export function page(ctx, height, palette) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, WIDTH, height, palette.page);
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 2;
  for (let x = -height; x < WIDTH; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.lineTo(x + height * 0.6, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** A hairline that fades out at both ends. */
export function rule(ctx, palette, y, half) {
  const clear = 'rgba(0,0,0,0)';
  ctx.fillStyle = linearGradient(ctx, 540 - half, 0, 540 + half, 0, [clear, palette.line, clear]);
  ctx.fillRect(540 - half, y, half * 2, 3);
}
