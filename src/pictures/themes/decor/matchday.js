/* Matchday: solid bars and a white headline plate. */
import { headline } from './shared.js';

export default {
  edges(ctx, width, height, accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 18);
    ctx.fillRect(0, height - 18, width, 18);
  },
  title(ctx, label, y) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(130, y - 68, 820, 90);
    headline(ctx, label, y, 62, { color: '#0b1d4a' });
  },
};
