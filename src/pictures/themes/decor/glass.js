/* Glass: a shattered border and a slanted plate. */
import { CREAM, NAVY, glassBorder } from '../../artFrames.js';
import { polygon, seededRandom } from '../../canvas.js';
import { headline } from './shared.js';

export default {
  edges(ctx, width, height, accent) {
    const colors = [accent, '#1d5f86', '#8fe0ea', NAVY];
    glassBorder(ctx, seededRandom(57), width, height, { top: 55, side: 48, bottom: 55 }, colors);
  },
  title(ctx, label, y) {
    const plate = [
      [135, y - 66],
      [925, y - 82],
      [950, y + 24],
      [160, y + 40],
    ];
    polygon(ctx, plate, NAVY, CREAM, 7);
    headline(ctx, label, y, 64, { letterSpacing: 2 });
  },
};
