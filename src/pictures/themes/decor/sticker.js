/* Sticker: an album page border and a tilted label. */
import { drawText, polygon, drawBox } from '../../canvas.js';
import { tilted } from './shared.js';

export default {
  edges(ctx, width, height) {
    drawBox(ctx, 20, 20, width - 40, height - 40, null, '#fdf8ea', 34);
    ['#0b1d4a', '#e8432e', '#f4a91f', '#1d8a63'].forEach((color, i) => {
      const [near, far] = [190 - i * 40, 224 - i * 40];
      polygon(
        ctx,
        [
          [width - near, height],
          [width, height - near],
          [width, height - far],
          [width - far, height],
        ],
        color,
      );
    });
  },
  title(ctx, label, y) {
    tilted(ctx, y, -0.025, () => {
      drawBox(ctx, -410, -70, 820, 98, '#14213d', '#fff', 6);
      drawText(ctx, label, 0, 2, 62, { maxWidth: 760 });
    });
  },
};
