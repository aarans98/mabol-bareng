/* Paint: brush swipes and splatter. */
import { CREAM, NAVY, brushStroke, splatter } from '../../artFrames.js';
import { drawText, seededRandom } from '../../canvas.js';
import { tilted } from './shared.js';

export default {
  edges(ctx, width, height, accent) {
    const random = seededRandom(91);
    const swipe = (curve, size, color) => brushStroke(ctx, random, curve, size, color);
    swipe(
      [
        [-60, 260],
        [20, 20],
        [330, -20],
      ],
      60,
      accent,
    );
    swipe(
      [
        [-60, height - 20],
        [540, height - 70],
        [1140, height - 10],
      ],
      70,
      accent,
    );
    splatter(ctx, random, width - 60, height - 160, 90, CREAM, 24);
  },
  title(ctx, label, y) {
    const curve = [
      [120, y - 14],
      [520, y - 50],
      [960, y - 30],
    ];
    brushStroke(ctx, seededRandom(5), curve, 106, CREAM);
    tilted(ctx, y, -0.02, () =>
      drawText(ctx, label, 0, 0, 56, { font: 'hand', color: NAVY, maxWidth: 700 }),
    );
  },
};
