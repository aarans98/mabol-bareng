/* Every match and every goal. */
import { playerName } from '../../domain/league.js';
import { countGoals } from '../../domain/standings.js';
import { finishedDays, nameOf, numberOf } from './shared.js';

export function matchSheets(league) {
  const finished = finishedDays(league);
  const newestFirst = finished.slice().reverse();
  const matches = newestFirst.flatMap((day) =>
    day.matches.flatMap((match, i) =>
      match.played
        ? [
            [
              day.date,
              numberOf(league, day),
              i + 1,
              nameOf(league, match.home),
              countGoals(match, match.home),
              countGoals(match, match.away),
              nameOf(league, match.away),
            ],
          ]
        : [],
    ),
  );
  const goals = newestFirst.flatMap((day) =>
    day.matches.flatMap((match, i) =>
      match.played
        ? match.goals.map((goal) => [
            day.date,
            numberOf(league, day),
            i + 1,
            nameOf(league, goal.team),
            playerName(league, goal.scorer),
            goal.assist ? playerName(league, goal.assist) : '',
          ])
        : [],
    ),
  );

  return [
    {
      name: 'Matches',
      head: ['Date', 'Matchday', 'Match', 'Home', 'Home goals', 'Away goals', 'Away'],
      rows: matches,
    },
    { name: 'Goals', head: ['Date', 'Matchday', 'Match', 'Team', 'Scorer', 'Assist'], rows: goals },
  ];
}
