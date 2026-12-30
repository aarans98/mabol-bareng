/* PL: paper with gradient tabs at head and foot, purple headline and a two-tone badge. */
import { badge, crown, foot, paper, words } from '../pl/style.js';

export default {
  paper,
  mark: crown,
  subtitle(ctx, label, y) {
    badge(ctx, label, '', y - 10);
  },
  edges(ctx, width, height) {
    foot(ctx, height);
  },
  title(ctx, label, y) {
    /* a fine white edge keeps the purple readable over a photo */
    const edge = { stroke: '#fff', strokeWidth: 10 };
    words(ctx, label, 540, y, 96, { weight: 900, maxWidth: 940, ...edge });
  },
};
