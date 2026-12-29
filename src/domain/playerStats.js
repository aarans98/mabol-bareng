import { motmOf } from './motm.js';
import { countGoals, findChampions, opponentOf, resultFor } from './standings.js';

/**
 * Totals for every player over the given matchdays.
 * Guest goals match no player, so they only count on the scoreboard.
 */
export function buildPlayerStats(players, matchdays) {
  const totals = new Map(
    players.map((player) => [
      player.id,
      {
        id: player.id,
        name: player.name,
        isKeeper: Boolean(player.gk),
        goals: 0,
        assists: 0,
        wins: 0,
        cleanSheets: 0,
        played: 0,
        titles: 0,
        motm: 0,
      },
    ]),
  );

  for (const matchday of matchdays) {
    /* one award for the whole matchday */
    const best = totals.get(motmOf(matchday));
    if (best) best.motm++;

    for (const champion of findChampions(matchday)) {
      for (const id of matchday.teams[champion.team]) {
        const row = totals.get(id);
        if (row) row.titles++;
      }
    }

    for (const match of matchday.matches.filter((item) => item.played)) {
      for (const goal of match.goals) {
        const scorer = totals.get(goal.scorer);
        const assistant = totals.get(goal.assist);
        if (scorer) scorer.goals++;
        if (assistant) assistant.assists++;
      }
      for (const team of [match.home, match.away]) {
        const won = resultFor(match, team) === 'W';
        const conceded = countGoals(match, opponentOf(match, team));
        for (const id of matchday.teams[team]) {
          const row = totals.get(id);
          if (!row) continue;
          row.played++;
          if (won) row.wins++;
          if (row.isKeeper && !conceded) row.cleanSheets++;
        }
      }
    }
  }
  return [...totals.values()].map((row) => ({ ...row, contributions: row.goals + row.assists }));
}
