/* Headings and helpers shared by the report tabs. */
import { hasResults, isTournament, matchdayNumber } from '../../domain/league.js';
import { describeTeam } from '../../domain/teams.js';
import { formatMonthYear } from '../../shared/format.js';

export const COUNT_HEADINGS = [
  'Matchdays',
  'Matches',
  'Goals',
  'Assists',
  'Goals + assists',
  'Wins',
  'Draws',
  'Losses',
  'Clean sheets (keeper)',
  'Monthly titles',
  'Player of the match',
];
export const TABLE_HEADINGS = [
  'Rank',
  'Team',
  'Played',
  'Won',
  'Drawn',
  'Lost',
  'Goals for',
  'Goals against',
  'Goal difference',
  'Points',
];
export const GOALS_CELL = 2;
export const ASSISTS_CELL = 3;

export const finishedDays = (league) =>
  league.days.filter(hasResults).sort((a, b) => a.date.localeCompare(b.date));

export const nameOf = (league, team) => describeTeam(league, team).name;
export const numberOf = (league, matchday) =>
  isTournament(matchday) ? matchday.title : matchdayNumber(league, matchday);
export const monthName = (monthKey) => formatMonthYear(`${monthKey}-15`);
export const roleOf = (player) => (player.gk ? 'Goalkeeper' : 'Field player');
export const groupBy = (keyOf, matchdays) =>
  [...new Set(matchdays.map(keyOf))].map((key) => [
    key,
    matchdays.filter((day) => keyOf(day) === key),
  ]);
