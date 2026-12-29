/* Gold medal that marks a Player of the match picture, on top of any frame. */
import { drawText, polygon, star } from './canvas.js';

export function paintMedal(ctx, x, y) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  for (const side of [-1, 1]) {
    polygon(
      ctx,
      [
        [x + side * 12, y + 40],
        [x + side * 70, y + 40],
        [x + side * 88, y + 160],
        [x + side * 56, y + 138],
        [x + side * 28, y + 164],
      ],
      '#e8432e',
    );
  }
  for (const [radius, color] of [
    [92, '#b97d0a'],
    [84, '#ffd21f'],
    [66, '#f4b400'],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  star(ctx, x, y - 16, 32, '#fff', '#8a5a00', 4);
  drawText(ctx, 'MVP', x, y + 46, 38, { font: 'condensed', weight: 900, color: '#3b2600' });
  ctx.restore();
}
