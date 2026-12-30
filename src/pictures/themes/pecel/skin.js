/* Pecel Lele's colours and decorations for the themed pictures. */
import { skin } from '../skin.js';
import { INK, cloth, lettering, mark, nameTag } from './style.js';

const decor = {
  paper: cloth,
  mark,
  edges() {},
  title: (ctx, label, y) => lettering(ctx, label, 540, y + 10, 104),
  subtitle: (ctx, label, y) => nameTag(ctx, label, y - 4),
};

export const PECEL_SKIN = skin('pecel', 'Pecel Lele', {
  ...decor,
  background: ['#fbf8ef', '#fbf8ef'],
  tint: '251,248,239',
  accent: '#e31b14',
  panel: '#fff',
  panelAlt: '#fff6cf',
  lead: '#a8ff1f',
  ink: INK,
  leadInk: INK,
  text: INK,
  edge: INK,
  edgeWidth: 4,
  font: 'banner',
  headingFont: 'banner',
  weight: 400,
});
