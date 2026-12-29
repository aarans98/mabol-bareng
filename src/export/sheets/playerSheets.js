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

export function playerSheets(league) {
  const finished = finishedDays(league);
  /** One player's totals over some matchdays. */
  const totalsFor = (player, matchdays) => {
    const stats = buildPlayerStats(league.players, matchdays).find((row) => row.id === player.id);
    const attended = matchdays.filter((day) => teamOfPlayer(day, player.id));
    const results = attended.flatMap((day) => {
      const team = teamOfPlayer(day, player.id);
      return day.matches
        .filter((match) => match.played && playsIn(match, team))
        .map((match) => resultFor(match, team));
    });
    const cells = [
      attended.length,
      stats.played,
      stats.goals,
      stats.assists,
      stats.goals + stats.assists,
      stats.wins,
      results.filter((result) => result === 'D').length,
      results.filter((result) => result === 'L').length,
      player.gk ? stats.cleanSheets : '',
      stats.titles,
      stats.motm,
    ];
    return { player, attended, cells };
  };
  const byGoalsThenAssists = (a, b) =>
    b.cells[GOALS_CELL] - a.cells[GOALS_CELL] ||
    b.cells[ASSISTS_CELL] - a.cells[ASSISTS_CELL] ||
    a.player.name.localeCompare(b.player.name);

  const allTime = league.players
    .map((player) => totalsFor(player, finished))
    .sort(byGoalsThenAssists);
  const playersPerPeriod = (keyOf, labelOf) =>
    groupBy(keyOf, finished)
      .reverse()
      .flatMap(([key, days]) =>
        league.players
          .map((player) => totalsFor(player, days))
          .filter((totals) => totals.attended.length)
          .sort(byGoalsThenAssists)
          .map(({ player, cells }) => [labelOf(key), player.name, roleOf(player), ...cells]),
      );
  const history = league.players.flatMap((player) =>
    finished
      .filter((day) => teamOfPlayer(day, player.id))
      .reverse()
      .map((day) => {
        const { cells } = totalsFor(player, [day]);
        const team = teamOfPlayer(day, player.id);
        const isChampion = findChampions(day).some((row) => row.team === team);
        return [
          player.name,
          day.date,
          numberOf(league, day),
          nameOf(league, team),
          cells[1],
          cells[2],
          cells[3],
          cells[5],
          isChampion ? 'Yes' : '',
          motmOf(day) === player.id ? 'Yes' : '',
        ];
      }),
  );

  return [
    {
      name: 'Players all time',
      head: [
        'Player',
        'Role',
        ...COUNT_HEADINGS,
        'Nickname',
        'Position',
        'Number',
        'First matchday',
        'Last matchday',
      ],
      rows: allTime.map(({ player, attended, cells }) => [
        player.name,
        roleOf(player),
        ...cells,
        player.nickname || '',
        player.position || '',
        player.number || '',
        attended[0]?.date || '',
        attended.at(-1)?.date || '',
      ]),
    },
    {
      name: 'Players by season',
      head: ['Season', 'Player', 'Role', ...COUNT_HEADINGS],
      rows: playersPerPeriod(yearOf, (year) => year),
    },
    {
      name: 'Players by month',
      head: ['Month', 'Player', 'Role', ...COUNT_HEADINGS],
      rows: playersPerPeriod(monthKeyOf, monthName),
    },
    {
      name: 'Player history',
      head: [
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
      ],
      rows: history,
    },
  ];
}
