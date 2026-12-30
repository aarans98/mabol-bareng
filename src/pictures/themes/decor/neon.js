/* Neon: glowing corner lines and headline. */
import { headline, corners } from './shared.js';

export default {
  edges(ctx, width, height, accent) {
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 30;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    for (const [x, y, dx, dy] of corners(width, height, 34)) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 190, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * 190);
      ctx.stroke();
    }
    ctx.restore();
  },
  title(ctx, label, y, accent) {
    headline(ctx, label, y, 78, { glow: accent, letterSpacing: 4 });
  },
};
