/* Every match and every goal. */
import { playerName } from '../../domain/league.js';
import { countGoals } from '../../domain/standings.js';
import { finishedDays, nameOf, numberOf } from './shared.js';

function matchRow(league, day, match, i) {
  return [
    day.date,
    numberOf(league, day),
    i + 1,
    nameOf(league, match.home),
    countGoals(match, match.home),
    countGoals(match, match.away),
    nameOf(league, match.away),
  ];
}

const goalRows = (league, day, match, i) =>
  match.goals.map((goal) => [
    day.date,
    numberOf(league, day),
    i + 1,
    nameOf(league, goal.team),
    playerName(league, goal.scorer),
    goal.assist ? playerName(league, goal.assist) : '',
  ]);

/** Rows built from every played match, newest matchday first. */
const fromPlayedMatches = (matchdays, rowsOf) =>
  matchdays.flatMap((day) =>
    day.matches.flatMap((match, i) => (match.played ? rowsOf(day, match, i) : [])),
  );

export function matchSheets(league) {
  const newestFirst = finishedDays(league).reverse();
  const matches = fromPlayedMatches(newestFirst, (...args) => [matchRow(league, ...args)]);
  const goals = fromPlayedMatches(newestFirst, (...args) => goalRows(league, ...args));
  return [
    {
      name: 'Matches',
      head: ['Date', 'Matchday', 'Match', 'Home', 'Home goals', 'Away goals', 'Away'],
      rows: matches,
    },
    { name: 'Goals', head: ['Date', 'Matchday', 'Match', 'Team', 'Scorer', 'Assist'], rows: goals },
  ];
}
