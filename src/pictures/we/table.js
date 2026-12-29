/* The rankings table: league standings and the month's table share these rows. */
import { drawCrest } from '../assets.js';
import { roundRect } from '../canvas.js';
import {
  AREA,
  LEFT,
  backdrop,
  caption,
  footer,
  header,
  row,
  sentence,
  subtitle,
  text,
} from './theme.js';

const NUMBERS = [
  ['Pt', (team) => team.points],
  ['W', (team) => team.won],
  ['D', (team) => team.drawn],
  ['L', (team) => team.lost],
  ['GS', (team) => team.goalsFor],
  ['GC', (team) => team.goalsAgainst],
  ['GD', (team) => team.goalsFor - team.goalsAgainst],
];
const COLUMN = 76;
const FIRST = LEFT + AREA - NUMBERS.length * COLUMN - 8;
const HEAD = 60;

function paintTeam(ctx, team, index, top, tall) {
  const middle = top + tall / 2;
  const size = Math.min(36, tall * 0.36);
  const cell = (value, x, options) => text(ctx, value, x, middle + size * 0.35, size, options);
  row(ctx, LEFT, top, AREA, tall, team.isLeader);
  ctx.fillStyle = 'rgba(0,0,0,.1)';
  for (let n = 0; n < NUMBERS.length; n += 2) {
    ctx.fillRect(FIRST + n * COLUMN, top, COLUMN, tall - 4);
  }
  cell('—', LEFT + 24);
  roundRect(ctx, LEFT + 50, middle - 30, 56, 60, 14, '#fff', '#2b2e36', 4);
  text(ctx, index + 1, LEFT + 78, middle + 11, 30, { weight: 700 });
  drawCrest(ctx, team.team, LEFT + 158, middle - 2, Math.min(86, tall * 0.74));
  cell(team.title, LEFT + 208, { align: 'left', maxWidth: FIRST - LEFT - 216 });
  NUMBERS.forEach(([, read], n) =>
    cell(read(team), FIRST + (n + 0.5) * COLUMN, { maxWidth: COLUMN - 8 }),
  );
}

/** Column names and one row per team, starting at `top`. */
export function paintTeamRows(ctx, teams, top, tall) {
  caption(ctx, LEFT, top, AREA, HEAD);
  const white = { color: '#fff', weight: 700 };
  text(ctx, 'Team', LEFT + 208, top + 41, 30, { ...white, align: 'left' });
  NUMBERS.forEach(([name], n) => text(ctx, name, FIRST + (n + 0.5) * COLUMN, top + 41, 30, white));
  teams.forEach((team, i) => paintTeam(ctx, team, i, top + HEAD + i * tall, tall));
}

export function paintWeStandings(ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  if (!isFrameOnly) backdrop(ctx, height);
  header(ctx, 'Rankings table');
  subtitle(ctx, info.subtitle);
  const top = 240;
  const room = height - safeBottom - 130 - top - HEAD;
  paintTeamRows(ctx, info.rows, top, Math.min(150, room / info.rows.length));
  footer(ctx, sentence(info.legend), height, safeBottom);
}
