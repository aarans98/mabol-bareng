/* Read-only questions about the league data: { players: [], days: [] }. */
export const findPlayer = (league, id) => league.players.find((player) => player.id === id);

export function playerName(league, id) {
  if (id === 'guest') return 'Guest';
  return findPlayer(league, id)?.name || 'Own goal';
}

export const hasResults = (matchday) => matchday.matches.some((match) => match.played);

export const teamOfPlayer = (matchday, playerId) =>
  Object.keys(matchday.teams).find((team) => matchday.teams[team].includes(playerId));

export const yearOf = (matchday) => matchday.date.slice(0, 4);
export const monthKeyOf = (matchday) => matchday.date.slice(0, 7);

/** Seasons that have a matchday, newest first. */
export const listSeasons = (league) => [...new Set(league.days.map(yearOf))].sort().reverse();

/** @param season a year such as '2026', or 'all' */
export const matchdaysInSeason = (league, season) =>
  league.days.filter((matchday) => season === 'all' || matchday.date.startsWith(season));

export const isTournament = (matchday) => Boolean(matchday.teamInfo);

/** Position of a matchday within its season, starting at 1. Tournaments are not numbered. */
export const matchdayNumber = (league, matchday) =>
  league.days.filter(
    (other) =>
      !isTournament(other) && yearOf(other) === yearOf(matchday) && other.date <= matchday.date,
  ).length;

/** "Matchday 4", or the tournament's name. */
export const matchdayLabel = (league, matchday) =>
  isTournament(matchday) ? matchday.title : `Matchday ${matchdayNumber(league, matchday)}`;

/** Every finished matchday in the same month, combined. */
export function monthSummary(league, matchday) {
  const days = league.days.filter(
    (other) => monthKeyOf(other) === monthKeyOf(matchday) && hasResults(other),
  );
  return {
    date: matchday.date,
    dayCount: days.length,
    matches: days.flatMap((day) => day.matches),
  };
}
