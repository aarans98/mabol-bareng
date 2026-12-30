/* Daylight: the white scoreboard's navy headline band and orange foot. */
import { polygon } from '../../canvas.js';
import { headline } from './shared.js';

export default {
  edges(ctx, width, height, accent) {
    ctx.fillStyle = '#0b1d4a';
    ctx.fillRect(0, 0, width, 18);
    ctx.fillStyle = accent;
    ctx.fillRect(0, height - 18, width, 18);
  },
  title(ctx, label, y) {
    const band = [
      [110, y - 72],
      [970, y - 84],
      [970, y + 24],
      [110, y + 36],
    ];
    polygon(ctx, band, '#0b1d4a');
    headline(ctx, label, y, 66, {});
  },
};
