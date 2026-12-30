/* Every score of one matchday in a list. */
import { drawCrest } from '../assets.js';
import { layout, longDate, scoreOf, scorerLines } from '../summaryStyles.js';
import { COLORS, HEADER_FOOT, SIDE, backdrop, sideTitle, text } from './theme.js';

const { left: LEFT, width: AREA } = SIDE;
/* above this many matches (a tournament day) only the scores are shown, so they stay readable */
const MOST_WITH_SCORERS = 8;

function paintRow(ctx, match, tall) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, AREA, tall);
  ctx.fillStyle = COLORS.line;
  ctx.fillRect(20, tall - 3, AREA - 40, 3);
  drawCrest(ctx, match.home, 290, 46, 68);
  drawCrest(ctx, match.away, 540, 46, 68);
  const name = { maxWidth: 230 };
  text(ctx, match.homeName.toUpperCase(), 240, 60, 40, { ...name, align: 'right' });
  text(ctx, match.awayName.toUpperCase(), 590, 60, 40, { ...name, align: 'left' });
  text(ctx, scoreOf(match, '-'), AREA / 2, 64, 54, {
    weight: 900,
    color: COLORS.cyan,
    maxWidth: 150,
  });
  scorerLines(ctx, match.homeLines, 325, 112, 'right', '#b9c4ff');
  scorerLines(ctx, match.awayLines, 505, 112, 'left', '#b9c4ff');
}

export function paintNightResults(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  const accent = info.headline ? info.headline.toUpperCase() : `MATCHDAY ${info.no}`;
  sideTitle(ctx, accent, info.isSchedule ? 'SCHEDULE' : 'RESULTS', height, safeBottom);
  text(ctx, longDate(info).toUpperCase(), LEFT + AREA / 2, HEADER_FOOT + 60, 32, {
    letterSpacing: 4,
  });
  const isScoresOnly = info.matches.length > MOST_WITH_SCORERS;
  const matches = isScoresOnly
    ? info.matches.map((match) => ({ ...match, homeGoals: [], awayGoals: [] }))
    : info.matches;
  /* a story has height to spare, so its list starts well below the header */
  const isStory = safeTop > 0;
  const box = {
    columns: 1,
    width: AREA,
    top: isStory ? 470 : HEADER_FOOT + 80,
    bottom: height - safeBottom - 30,
    cell: AREA,
    base: isScoresOnly ? 92 : 100,
    line: 30,
  };
  ctx.save();
  ctx.translate(LEFT, 0);
  layout(ctx, { ...info, matches }, box, (match, tall) => paintRow(ctx, match, tall - 8));
  ctx.restore();
}
