/* PL's entry in the list of themes: white boxes with a fine green edge, purple lettering. */
import { skin } from '../skin.js';
import { LINE, PURPLE } from './style.js';

export const PL_SKIN = skin('pl', 'PL', {
  background: ['#fbfbfd', '#f0eef5'],
  tint: '251,251,253',
  accent: PURPLE,
  panel: '#fff',
  panelAlt: '#f7f6fa',
  lead: '#c4ff6b',
  ink: PURPLE,
  leadInk: PURPLE,
  text: PURPLE,
  edge: LINE,
  edgeWidth: 3,
  font: 'rounded',
  weight: 800,
});
