/* Player of the match, one per matchday: the admin's choice, otherwise picked from the results. */
import { resultFor } from './standings.js';

/**
 * Automatic pick once every match is finished: most goals + assists, then goals, then wins.
 * Returns '' when there is nobody to pick.
 */
export function motmOf(matchday) {
  const squads = Object.values(matchday.teams).flat();
  if (!matchday.matches.some((match) => match.played)) return '';
  if (squads.includes(matchday.motm)) return matchday.motm;
  if (!matchday.matches.every((match) => match.played)) return '';

  const goals = matchday.matches.flatMap((match) => match.goals);
  const rows = Object.entries(matchday.teams).flatMap(([team, ids]) => {
    const wins = matchday.matches.filter(
      (match) => (match.home === team || match.away === team) && resultFor(match, team) === 'W',
    ).length;
    return ids.map((id) => {
      const scored = goals.filter((goal) => goal.scorer === id).length;
      const assisted = goals.filter((goal) => goal.assist === id).length;
      return { id, scored, total: scored + assisted, wins };
    });
  });
  rows.sort((a, b) => b.total - a.total || b.scored - a.scored || b.wins - a.wins);
  return rows[0]?.total ? rows[0].id : '';
}
