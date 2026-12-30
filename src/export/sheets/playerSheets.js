/* Player totals: all time, by season, by month, and each matchday. */
import { monthKeyOf, teamOfPlayer, yearOf } from '../../domain/league.js';
import { motmOf } from '../../domain/motm.js';
import { buildPlayerStats } from '../../domain/playerStats.js';
import { findChampions, playsIn, resultFor } from '../../domain/standings.js';
import {
  COUNT_HEADINGS,
  GOALS_CELL,
  ASSISTS_CELL,
  finishedDays,
  nameOf,
  numberOf,
  monthName,
  roleOf,
  groupBy,
} from './shared.js';

/** Draws and losses from the matches the player's team played on those days. */
function countResults(player, attended) {
  const results = attended.flatMap((day) => {
    const team = teamOfPlayer(day, player.id);
    return day.matches
      .filter((match) => match.played && playsIn(match, team))
      .map((match) => resultFor(match, team));
  });
  const count = (wanted) => results.filter((result) => result === wanted).length;
  return { draws: count('D'), losses: count('L') };
}

/** One player's totals over some matchdays, in the order of COUNT_HEADINGS. */
function totalsFor(league, player, matchdays) {
  const stats = buildPlayerStats(league.players, matchdays).find((row) => row.id === player.id);
  const attended = matchdays.filter((day) => teamOfPlayer(day, player.id));
  const { draws, losses } = countResults(player, attended);
  const cells = [
    attended.length,
    stats.played,
    stats.goals,
    stats.assists,
    stats.goals + stats.assists,
    stats.wins,
    draws,
    losses,
    player.gk ? stats.cleanSheets : '',
    stats.titles,
    stats.motm,
  ];
  return { player, attended, cells };
}

const byGoalsThenAssists = (a, b) =>
  b.cells[GOALS_CELL] - a.cells[GOALS_CELL] ||
  b.cells[ASSISTS_CELL] - a.cells[ASSISTS_CELL] ||
  a.player.name.localeCompare(b.player.name);

const rankedTotals = (league, matchdays) =>
  league.players.map((player) => totalsFor(league, player, matchdays)).sort(byGoalsThenAssists);

function allTimeSheet(league, finished) {
  const rows = rankedTotals(league, finished).map(({ player, attended, cells }) => [
    player.name,
    roleOf(player),
    ...cells,
    player.nickname || '',
    player.position || '',
    player.number || '',
    attended[0]?.date || '',
    attended.at(-1)?.date || '',
  ]);
  const extra = ['Nickname', 'Position', 'Number', 'First matchday', 'Last matchday'];
  return { name: 'Players all time', head: ['Player', 'Role', ...COUNT_HEADINGS, ...extra], rows };
}

/** One block of rows per season or month, newest first. */
function periodSheet(league, finished, { name, heading, keyOf, labelOf }) {
  const rows = groupBy(keyOf, finished)
    .reverse()
    .flatMap(([key, days]) =>
      rankedTotals(league, days)
        .filter((totals) => totals.attended.length)
        .map(({ player, cells }) => [labelOf(key), player.name, roleOf(player), ...cells]),
    );
  return { name, head: [heading, 'Player', 'Role', ...COUNT_HEADINGS], rows };
}

function historyRow(league, player, day) {
  const { cells } = totalsFor(league, player, [day]);
  const [, played, goals, assists, , wins] = cells;
  const team = teamOfPlayer(day, player.id);
  const isChampion = findChampions(day).some((row) => row.team === team);
  return [
    player.name,
    day.date,
    numberOf(league, day),
    nameOf(league, team),
    played,
    goals,
    assists,
    wins,
    isChampion ? 'Yes' : '',
    motmOf(day) === player.id ? 'Yes' : '',
  ];
}

const HISTORY_HEADINGS = [
  'Player',
  'Date',
  'Matchday',
  'Team',
  'Matches',
  'Goals',
  'Assists',
  'Wins',
  'Champions of the month',
  'Player of the match',
];

/** Every player's matchdays, newest first. */
function historySheet(league, finished) {
  const rows = league.players.flatMap((player) =>
    finished
      .filter((day) => teamOfPlayer(day, player.id))
      .reverse()
      .map((day) => historyRow(league, player, day)),
  );
  return { name: 'Player history', head: HISTORY_HEADINGS, rows };
}

export function playerSheets(league) {
  const finished = finishedDays(league);
  const bySeason = { name: 'Players by season', heading: 'Season', keyOf: yearOf };
  const byMonth = { name: 'Players by month', heading: 'Month', keyOf: monthKeyOf };
  return [
    allTimeSheet(league, finished),
    periodSheet(league, finished, { ...bySeason, labelOf: (year) => year }),
    periodSheet(league, finished, { ...byMonth, labelOf: monthName }),
    historySheet(league, finished),
  ];
}
