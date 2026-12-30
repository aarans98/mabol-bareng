/* A matchday's scores, and one match over the user's photo, as WE menus. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { layout, longDate, scoreOf, scorerLines } from '../summaryStyles.js';
import { AREA, LEFT, backdrop, caption, footer, header, row, subtitle, text } from './theme.js';

/* above this many matches (a tournament day) only the scores are shown */
const MOST_WITH_SCORERS = 8;
const MUTED = '#3d414b';

function paintScoreLine(ctx, match, middle) {
  drawCrest(ctx, match.home, 360, middle, 70);
  drawCrest(ctx, match.away, 720, middle, 70);
  const name = { maxWidth: 270 };
  text(ctx, match.homeName, 310, middle + 12, 34, { ...name, align: 'right' });
  text(ctx, match.awayName, 770, middle + 12, 34, { ...name, align: 'left' });
  text(ctx, scoreOf(match), 540, middle + 14, 40, { weight: 700 });
}

export function paintWeResults(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  header(ctx, info.isSchedule ? 'Match schedule' : 'Match results');
  subtitle(ctx, `${info.headline || `Matchday ${info.no}`} · ${longDate(info)}`);
  const isScoresOnly = info.matches.length > MOST_WITH_SCORERS;
  const matches = isScoresOnly
    ? info.matches.map((match) => ({ ...match, homeGoals: [], awayGoals: [] }))
    : info.matches;
  const box = {
    columns: 1,
    width,
    top: 235,
    bottom: height - safeBottom - 125,
    cell: width,
    base: isScoresOnly ? 80 : 96,
    line: 30,
  };
  layout(ctx, { ...info, matches }, box, (match, tall) => {
    row(ctx, LEFT, 0, AREA, tall - 4, false);
    paintScoreLine(ctx, match, isScoresOnly ? 36 : 46);
    scorerLines(ctx, match.homeLines, 395, 108, 'right', MUTED);
    scorerLines(ctx, match.awayLines, 685, 108, 'left', MUTED);
  });
  footer(ctx, info.week, height, safeBottom);
}

export function paintWeMatchResult(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const { match } = info;
  if (!isFrameOnly) {
    if (photo.image) drawCoverPhoto(ctx, height);
    else backdrop(ctx, height);
  }
  header(ctx, 'Full time');
  const sides = [match.homeGoals, match.awayGoals];
  const lines = Math.max(1, ...sides.map((list) => list.length));
  const step = Math.min(46, 230 / lines);
  const top = height - safeBottom - 130 - lines * step - 24 - 110 - 60;
  caption(ctx, LEFT, top, AREA);
  text(ctx, 'Match result', 540, top + 41, 30, { color: '#fff', weight: 700 });
  row(ctx, LEFT, top + 60, AREA, 110, true);
  paintScoreLine(ctx, match, top + 112);
  row(ctx, LEFT, top + 170, AREA, lines * step + 24, false);
  sides.forEach((list, i) =>
    list.forEach((name, n) =>
      text(ctx, name, 300 + i * 480, top + 170 + (n + 0.85) * step, step * 0.65, {
        maxWidth: 440,
      }),
    ),
  );
  footer(ctx, info.week, height, safeBottom);
}
