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

/** League table, ordered by points, goal difference, head-to-head, then goals scored. */
export function buildStandings(matches) {
  const rows = teamsIn(matches).map((team) => ({
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  }));
  const rowOf = Object.fromEntries(rows.map((row) => [row.team, row]));
  const played = matches.filter((match) => match.played);

  for (const match of played) {
    for (const team of [match.home, match.away]) {
      const row = rowOf[team];
      const result = resultFor(match, team);
      row.played++;
      row.goalsFor += countGoals(match, team);
      row.goalsAgainst += countGoals(match, opponentOf(match, team));
      row.points += POINTS[result];
      row[{ W: 'won', D: 'drawn', L: 'lost' }[result]]++;
    }
  }

  /* head-to-head: a mini table among the teams level on points and goal difference */
  for (const row of rows) {
    const tied = rows
      .filter(
        (other) => other.points === row.points && goalDifference(other) === goalDifference(row),
      )
      .map((other) => other.team);
    row.headToHead = played
      .filter(
        (match) =>
          tied.includes(match.home) && tied.includes(match.away) && playsIn(match, row.team),
      )
      .reduce((total, match) => total + POINTS[resultFor(match, row.team)], 0);
  }

  return rows.sort(
    (a, b) =>
      b.points - a.points ||
      goalDifference(b) - goalDifference(a) ||
      b.headToHead - a.headToHead ||
      b.goalsFor - a.goalsFor,
  );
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
