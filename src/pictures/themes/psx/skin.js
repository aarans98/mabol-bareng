/* WE PSX's entry in the list of themes: black boxes, pixel lettering, yellow leader. */
import { skin } from '../skin.js';
import { EDGE, YELLOW } from './style.js';

export const PSX_SKIN = skin('psx', 'WE PSX', {
  background: ['#050a1c', '#14276b'],
  tint: '5,10,28',
  accent: YELLOW,
  panel: 'rgba(10,13,20,.92)',
  panelAlt: 'rgba(22,32,66,.92)',
  lead: '#26408f',
  ink: '#fff',
  leadInk: YELLOW,
  text: '#fff',
  edge: EDGE,
  edgeWidth: 3,
  font: 'pixel',
  headingFont: 'pixel',
  weight: 400,
});
