/* Matchday, monthly and season tables. */
import { isTournament, monthKeyOf, yearOf } from '../../domain/league.js';
import { buildStandings, goalDifference } from '../../domain/standings.js';
import { TABLE_HEADINGS, finishedDays, nameOf, numberOf, monthName, groupBy } from './shared.js';

const tableRow = (league, row, i) => [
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
];

/** One league table per period, newest first. */
const tablesPerPeriod = (league, matchdays, keyOf, leadingCells) =>
  groupBy(keyOf, matchdays)
    .reverse()
    .flatMap(([key, days]) =>
      buildStandings(days.flatMap((day) => day.matches)).map((row, i) => [
        ...leadingCells(key, days),
        ...tableRow(league, row, i),
      ]),
    );

export function tableSheets(league) {
  const finished = finishedDays(league);
  const regular = finished.filter((day) => !isTournament(day));
  const byDay = (date, days) => [date, numberOf(league, days[0])];
  const sheet = (name, leading, rows) => ({ name, head: [...leading, ...TABLE_HEADINGS], rows });
  return [
    sheet(
      'Matchday tables',
      ['Date', 'Matchday'],
      tablesPerPeriod(league, finished, (day) => day.date, byDay),
    ),
    sheet(
      'Monthly tables',
      ['Month'],
      tablesPerPeriod(league, finished, monthKeyOf, (key) => [monthName(key)]),
    ),
    sheet(
      'Season tables',
      ['Season'],
      tablesPerPeriod(league, regular, yearOf, (year) => [year]),
    ),
  ];
}
