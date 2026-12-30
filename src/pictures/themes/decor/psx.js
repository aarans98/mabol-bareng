/* WE PSX: scanlined menu screen, white cover plate, steel title bar and yellow arrow. */
import { polygon } from '../../canvas.js';
import { YELLOW, mark, screen, titleBar, words } from '../psx/style.js';

export default {
  paper: screen,
  mark,
  subtitle(ctx, label, y) {
    words(ctx, label, 540, y, 36, { color: YELLOW, maxWidth: 900 });
  },
  edges(ctx, width, height) {
    const arrow = [
      [width / 2 - 18, height - 40],
      [width / 2 + 18, height - 40],
      [width / 2, height - 16],
    ];
    polygon(ctx, arrow, YELLOW);
  },
  title: (ctx, label, y) => titleBar(ctx, label, y),
};
