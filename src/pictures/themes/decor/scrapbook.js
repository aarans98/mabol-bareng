/* Scrapbook: a paper border, tape and a handwritten strip. */
import { drawText } from '../../canvas.js';
import { tilted, corners } from './shared.js';

export default {
  edges(ctx, width, height) {
    ctx.strokeStyle = '#fdfbf4';
    ctx.lineWidth = 30;
    ctx.strokeRect(15, 15, width - 30, height - 30);
    for (const [x, y, dx, dy] of corners(width, height, 52)) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.75 * dx * dy);
      ctx.fillStyle = 'rgba(255,226,120,.85)';
      ctx.fillRect(-105, -28, 210, 56);
      ctx.restore();
    }
  },
  title(ctx, label, y, accent) {
    tilted(ctx, y, 0.02, () => {
      ctx.fillStyle = accent;
      ctx.fillRect(-400, -68, 800, 94);
      drawText(ctx, label, 0, 0, 58, { font: 'hand', color: '#1b2340', maxWidth: 750 });
    });
  },
};
