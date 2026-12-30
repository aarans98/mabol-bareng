import { TEAMS } from '../config/teams.js';

export const countGoals = (match, team) => match.goals.filter((goal) => goal.team === team).length;

export const opponentOf = (match, team) => (match.home === team ? match.away : match.home);

export const playsIn = (match, team) => match.home === team || match.away === team;

/** 'W', 'D' or 'L' from the point of view of one team. */
export function resultFor(match, team) {
  const scored = countGoals(match, team);
  const conceded = countGoals(match, opponentOf(match, team));
  if (scored > conceded) return 'W';
  return scored < conceded ? 'L' : 'D';
}

const POINTS = { W: 3, D: 1, L: 0 };
export const goalDifference = (row) => row.goalsFor - row.goalsAgainst;

/** The colour teams when they appear (or nothing has been played), plus any custom teams. */
function teamsIn(matches) {
  const ids = [...new Set(matches.flatMap((match) => [match.home, match.away]))];
  const custom = ids.filter((id) => !TEAMS.includes(id));
  const hasStandard = ids.length > custom.length || !ids.length;
  return [...(hasStandard ? TEAMS : []), ...custom];
}

const emptyRow = (team) => ({
  team,
  played: 0,
  won: 0,
  drawn: 0,
  lost: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  points: 0,
});

/** Adds one played match to one team's line. */
function addResult(row, match, team) {
  const result = resultFor(match, team);
  row.played++;
  row.goalsFor += countGoals(match, team);
  row.goalsAgainst += countGoals(match, opponentOf(match, team));
  row.points += POINTS[result];
  row[{ W: 'won', D: 'drawn', L: 'lost' }[result]]++;
}

/** Points won in a mini table of the teams level on points and goal difference. */
function headToHead(row, rows, played) {
  const isLevel = (other) =>
    other.points === row.points && goalDifference(other) === goalDifference(row);
  const tied = rows.filter(isLevel).map((other) => other.team);
  const between = (match) =>
    tied.includes(match.home) && tied.includes(match.away) && playsIn(match, row.team);
  return played
    .filter(between)
    .reduce((total, match) => total + POINTS[resultFor(match, row.team)], 0);
}

const byRank = (a, b) =>
  b.points - a.points ||
  goalDifference(b) - goalDifference(a) ||
  b.headToHead - a.headToHead ||
  b.goalsFor - a.goalsFor;

/** League table, ordered by points, goal difference, head-to-head, then goals scored. */
export function buildStandings(matches) {
  const rows = teamsIn(matches).map(emptyRow);
  const rowOf = Object.fromEntries(rows.map((row) => [row.team, row]));
  const played = matches.filter((match) => match.played);
  for (const match of played) {
    for (const team of [match.home, match.away]) addResult(rowOf[team], match, team);
  }
  for (const row of rows) row.headToHead = headToHead(row, rows, played);
  return rows.sort(byRank);
}

/** Winners of a finished matchday (more than one only if every tiebreak is level). */
export function findChampions(matchday) {
  if (!matchday.matches.length || !matchday.matches.every((match) => match.played)) return [];
  const rows = buildStandings(matchday.matches);
  const [first] = rows;
  return rows.filter(
    (row) =>
      row.points === first.points &&
      goalDifference(row) === goalDifference(first) &&
      row.headToHead === first.headToHead &&
      row.goalsFor === first.goalsFor,
  );
}
