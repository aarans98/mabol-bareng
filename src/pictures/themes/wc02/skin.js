/* WC02's colours and decorations for the themed pictures. */
import { skin } from '../skin.js';
import { BLUE, GOLD, NAVY, mark, redCard, redEdge, words } from './style.js';

const decor = {
  paper: redCard,
  mark,
  edges: (ctx, width, height) => redEdge(ctx, height),
  title(ctx, label, y) {
    const look = { color: '#fff', stroke: NAVY, strokeWidth: 14, maxWidth: 940 };
    words(ctx, label, 540, y + 8, 110, look);
  },
  subtitle(ctx, label, y) {
    ctx.fillStyle = BLUE;
    ctx.fillRect(160, y - 34, 760, 50);
    words(ctx, label, 540, y + 3, 34, { color: '#fff', maxWidth: 720 });
  },
};

export const WC02_SKIN = skin('wc02', 'WC02', {
  ...decor,
  background: ['#a3121c', '#3a040a'],
  tint: '58,4,10',
  accent: GOLD,
  panel: '#fff',
  panelAlt: '#fbeceb',
  lead: GOLD,
  ink: NAVY,
  leadInk: NAVY,
  text: '#fff',
  edge: NAVY,
  edgeWidth: 3,
});
