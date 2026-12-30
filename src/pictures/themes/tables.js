/* League standings and player leaders. */
import { drawCrest } from '../assets.js';
import { background, header, headings, inkOn, panel, text } from './kit.js';

const NUMBERS = [
  ['P', (row) => row.played, 590],
  ['W', (row) => row.won, 660],
  ['D', (row) => row.drawn, 730],
  ['L', (row) => row.lost, 800],
  ['GD', (row) => row.goalsFor - row.goalsAgainst, 875],
  ['PTS', (row) => row.points, 965],
];

/** Rows share the room evenly, up to a comfortable height. */
function fit(count, top, bottom, tallest) {
  const tall = Math.min(tallest, (bottom - top) / count);
  return { tall, start: top + (bottom - top - tall * count) / 2 };
}

/** One team's line in the standings; `box` is its slot down the picture. */
function standingsRow(ctx, skin, row, { index, top, tall }) {
  const middle = top + tall / 2;
  const lead = row.isLeader;
  const style = { color: inkOn(skin, lead) };
  const size = Math.min(46, tall * 0.4);
  const baseline = middle + size * 0.35;
  panel(ctx, skin, 70, top + 4, 940, tall - 8, { lead, index });
  drawCrest(ctx, row.team, 125, middle, Math.min(84, tall * 0.66));
  const name = { ...style, align: 'left', maxWidth: 370 };
  text(ctx, skin, row.title.toUpperCase(), 180, baseline, size, name);
  for (const [, read, x] of NUMBERS) {
    text(ctx, skin, read(row), x, baseline, size, { ...style, maxWidth: 70 });
  }
}

/** One player's line in a ranking. */
function rankingRow(ctx, skin, row, { index, top, tall, lead }) {
  const style = { color: inkOn(skin, lead) };
  const size = Math.min(44, tall * 0.55);
  const baseline = top + tall / 2 + size * 0.35;
  panel(ctx, skin, 70, top + 3, 940, tall - 6, { lead, index });
  const name = { ...style, align: 'left', maxWidth: 580 };
  text(ctx, skin, row.name.toUpperCase(), 110, baseline, size, name);
  text(ctx, skin, row.games, 760, baseline, size, style);
  text(ctx, skin, row.total, 935, baseline, size, style);
}

export function paintStandings(skin, ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) background(ctx, height, skin);
  const top = header(ctx, skin, height, safeTop, 'Standings', info.subtitle) + 56;
  const { tall, start } = fit(info.rows.length, top, height - safeBottom - 140, 140);
  const columns = NUMBERS.map(([label, , x]) => [label, x]);
  headings(ctx, skin, start - 14, [['TEAM', 180, 'left'], ...columns]);
  info.rows.forEach((row, index) =>
    standingsRow(ctx, skin, row, { index, top: start + index * tall, tall }),
  );
  text(ctx, skin, info.legend, 540, height - safeBottom - 82, 32, {
    color: skin.text,
    letterSpacing: 3,
  });
}

export function paintRanking(skin, ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) background(ctx, height, skin);
  const top = header(ctx, skin, height, safeTop, info.title, info.subtitle) + 56;
  const { tall, start } = fit(info.rows.length, top, height - safeBottom - 80, 100);
  headings(ctx, skin, start - 14, [
    ['PLAYER', 110, 'left'],
    ['GAMES', 760],
    [info.unit, 935],
  ]);
  info.rows.forEach((row, index) => {
    const lead = row.total === info.rows[0].total;
    rankingRow(ctx, skin, row, { index, top: start + index * tall, tall, lead });
  });
}
