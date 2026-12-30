/* Comic: a panel border, halftone dots and loud lettering. */
import { drawText } from '../../canvas.js';
import { tilted } from './shared.js';

export default {
  edges(ctx, width, height) {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 46;
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 12;
    ctx.strokeRect(42, 42, width - 84, height - 84);
    ctx.fillStyle = '#ffe13b';
    for (let a = 0; a < 7; a++)
      for (let k = 0; k < 7 - a; k++) {
        ctx.beginPath();
        ctx.arc(width - 62 - a * 30, height - 62 - k * 30, 11 - (a + k), 0, 7);
        ctx.fill();
      }
  },
  title(ctx, label, y) {
    tilted(ctx, y, -0.035, () =>
      drawText(ctx, label, 0, 8, 100, {
        font: 'comic',
        color: '#ffe13b',
        stroke: '#111',
        strokeWidth: 20,
        maxWidth: 780,
      }),
    );
  },
};
