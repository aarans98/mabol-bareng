/* Match results: the whole matchday, or one match over its photo. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { WIDTH, fade } from '../canvas.js';
import { layout, longDate, scoreOf, scorerLines } from '../summaryStyles.js';
import { background, brand, header, panel, text } from './kit.js';

const CELL = 920;

/** Crests, names and score across one row of the given width. */
function scoreLine(ctx, skin, match, x, middle, width, crest) {
  drawCrest(ctx, match.home, x + crest * 0.75, middle, crest);
  drawCrest(ctx, match.away, x + width - crest * 0.75, middle, crest);
  const edge = crest * 1.4;
  const maxWidth = width / 2 - edge - 115;
  const name = (value, at, align) =>
    text(ctx, skin, value.toUpperCase(), at, middle + 16, 44, { align, maxWidth });
  name(match.homeName, x + edge, 'left');
  name(match.awayName, x + width - edge, 'right');
  text(ctx, skin, scoreOf(match), x + width / 2, middle + 22, 62, { maxWidth: 170 });
}

/** Each side's scorers in its own half of the single-match box. */
function scorerColumns(ctx, skin, match, top, step) {
  [match.homeGoals, match.awayGoals].forEach((names, side) =>
    names.forEach((name, n) => {
      const x = 300 + side * 480;
      text(ctx, skin, name, x, top + n * step, step * 0.8, { maxWidth: 440 });
    }),
  );
}

/* a tournament has too many matches for scorers, so it lists scores only, like UCL and WE */
const MOST_WITH_SCORERS = 8;

function scoreList(ctx, skin, matches, top, bottom) {
  const tall = Math.min(90, (bottom - top) / matches.length);
  const start = top + (bottom - top - tall * matches.length) / 2;
  matches.forEach((match, i) => {
    const middle = start + i * tall + tall / 2;
    panel(ctx, skin, 80, middle - tall / 2 + 4, CELL, tall - 8, { index: i });
    scoreLine(ctx, skin, match, 80, middle, CELL, Math.min(70, tall * 0.8));
  });
}

function scoreCards(ctx, skin, info, top, bottom) {
  const room = { width: WIDTH - 120, top, bottom, cell: CELL, columns: 1 };
  ctx.save();
  ctx.translate(60, 0);
  layout(ctx, info, { ...room, base: 108, line: 30 }, (match, size) => {
    panel(ctx, skin, 0, 0, CELL, size - 8);
    scoreLine(ctx, skin, match, 0, 50, CELL, 76);
    scorerLines(ctx, match.homeLines, 30, 114, 'left', skin.ink);
    scorerLines(ctx, match.awayLines, CELL - 30, 114, 'right', skin.ink);
  });
  ctx.restore();
}

export function paintResults(skin, ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) background(ctx, height, skin);
  const name = info.headline || `Match #${info.no}`;
  const title = info.isSchedule ? 'Schedule' : name;
  const subtitle = info.isSchedule ? `${name} • ${longDate(info)}` : longDate(info);
  const top = header(ctx, skin, height, safeTop, title, subtitle);
  const bottom = height - safeBottom - 80;
  if (info.matches.length > MOST_WITH_SCORERS) scoreList(ctx, skin, info.matches, top, bottom);
  else scoreCards(ctx, skin, info, top, bottom);
}

export function paintResult(skin, ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const { match } = info;
  if (!isFrameOnly) {
    if (photo.image) drawCoverPhoto(ctx, height);
    else background(ctx, height, skin);
  }
  fade(ctx, height - 700 - safeBottom, height, skin.tint);
  skin.edges(ctx, width, height, skin.accent);
  brand(ctx, skin);

  const lines = Math.max(1, match.homeGoals.length, match.awayGoals.length);
  const step = Math.min(42, 200 / lines);
  const tall = 190 + lines * step + 30;
  const y = height - safeBottom - 165 - tall;
  skin.title(ctx, 'FULL TIME', y - 50, skin.accent);
  panel(ctx, skin, 60, y, 960, tall);
  scoreLine(ctx, skin, match, 60, y + 95, 960, 120);
  scorerColumns(ctx, skin, match, y + 200, step);
  text(ctx, skin, info.week.toUpperCase(), 540, height - safeBottom - 108, 30, {
    color: skin.text,
    maxWidth: 860,
  });
}
