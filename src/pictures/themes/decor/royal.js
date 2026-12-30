/* Royal: the full-time poster's purple corner swirls and a wide white headline. */
import { swirls } from '../../swirls.js';
import { headline } from './shared.js';

export default {
  edges(ctx, width, height) {
    swirls(ctx, width, height);
  },
  title(ctx, label, y) {
    headline(ctx, label, y, 88, { letterSpacing: 4 });
  },
};
