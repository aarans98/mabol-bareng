/* One theme: shared defaults, its decorations, then its own colours. */
import { DECOR } from './decor/index.js';

export const skin = (key, label, look) => ({
  key,
  label,
  font: 'condensed',
  weight: 900,
  edge: null,
  edgeWidth: 0,
  ...DECOR[key],
  ...look,
});
