/* Every theme beyond UCL and WE, for each kind of full picture and the player card. */
import { skinLook } from '../squads/looks.js';
import { paintSquads } from '../squads/paint.js';
import { backdrop } from './kit.js';
import { paintPlRanking, paintPlStandings } from './pl/board.js';
import { paintCard } from './playerCard.js';
import { paintResult, paintResults } from './results.js';
import { SKINS } from './skins.js';
import { paintRanking, paintStandings } from './tables.js';

/** One design per theme, each painting with that theme's colours. */
const themed = (paint) =>
  Object.fromEntries(
    SKINS.map((skin) => [skin.key, { label: skin.label, draw: (...args) => paint(skin, ...args) }]),
  );

/** The order everywhere: Royal and Daylight, then UCL and WE, then the rest. */
export const inOrder = (night, we, { royal, daylight, ...rest }) => ({
  royal,
  daylight,
  night,
  we,
  ...rest,
});

export const THEMED_RESULTS = themed(paintResults);
export const THEMED_RESULT = themed(paintResult);
/* PL lays its tables out differently; the key keeps its place in the list */
const pl = (draw) => ({ label: 'PL', draw });
export const THEMED_STANDINGS = { ...themed(paintStandings), pl: pl(paintPlStandings) };
export const THEMED_RANKING = { ...themed(paintRanking), pl: pl(paintPlRanking) };
export const THEMED_SQUADS = themed((skin, ...args) => paintSquads(skinLook(skin), ...args));
export const THEMED_CARDS = themed(paintCard);
export const THEMED_BACKDROPS = Object.fromEntries(
  SKINS.map((skin) => [skin.key, (ctx, height) => backdrop(ctx, height, skin)]),
);
