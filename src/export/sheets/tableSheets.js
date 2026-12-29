/* Matchday, monthly and season tables. */
import { isTournament, monthKeyOf, yearOf } from '../../domain/league.js';
import { buildStandings, goalDifference } from '../../domain/standings.js';
import { TABLE_HEADINGS, finishedDays, nameOf, numberOf, monthName, groupBy } from './shared.js';

export function tableSheets(league) {
  const finished = finishedDays(league);
  const standingsPerPeriod = (keyOf, leadingCells, matchdays = finished) =>
    groupBy(keyOf, matchdays)
      .reverse()
      .flatMap(([key, days]) =>
        buildStandings(days.flatMap((day) => day.matches)).map((row, i) => [
          ...leadingCells(key, days),
          i + 1,
          nameOf(league, row.team),
          row.played,
          row.won,
          row.drawn,
          row.lost,
          row.goalsFor,
          row.goalsAgainst,
          goalDifference(row),
          row.points,
        ]),
      );

  return [
    {
      name: 'Matchday tables',
      head: ['Date', 'Matchday', ...TABLE_HEADINGS],
      rows: standingsPerPeriod(
        (day) => day.date,
        (date, days) => [date, numberOf(league, days[0])],
      ),
    },
    {
      name: 'Monthly tables',
      head: ['Month', ...TABLE_HEADINGS],
      rows: standingsPerPeriod(monthKeyOf, (key) => [monthName(key)]),
    },
    {
      name: 'Season tables',
      head: ['Season', ...TABLE_HEADINGS],
      rows: standingsPerPeriod(
        yearOf,
        (year) => [year],
        finished.filter((day) => !isTournament(day)),
      ),
    },
  ];
}
