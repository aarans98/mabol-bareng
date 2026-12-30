import { motmOf } from './motm.js';
import { countGoals, findChampions, opponentOf, resultFor } from './standings.js';

const emptyTotals = (player) => ({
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
});

/** The player of the match, and a title for everyone in the winning squad. */
function addAwards(totals, matchday) {
  /* one award for the whole matchday */
  const best = totals.get(motmOf(matchday));
  if (best) best.motm++;
  const winners = findChampions(matchday).flatMap((champion) => matchday.teams[champion.team]);
  for (const id of winners) {
    const row = totals.get(id);
    if (row) row.titles++;
  }
}

function addGoals(totals, goals) {
  for (const goal of goals) {
    const scorer = totals.get(goal.scorer);
    const assistant = totals.get(goal.assist);
    if (scorer) scorer.goals++;
    if (assistant) assistant.assists++;
  }
}

/** Appearances, wins and clean sheets for one side of a match. */
function addAppearances(totals, squad, match, team) {
  const won = resultFor(match, team) === 'W';
  const conceded = countGoals(match, opponentOf(match, team));
  for (const id of squad) {
    const row = totals.get(id);
    if (!row) continue;
    row.played++;
    if (won) row.wins++;
    if (row.isKeeper && !conceded) row.cleanSheets++;
  }
}

function addMatches(totals, matchday) {
  for (const match of matchday.matches.filter((item) => item.played)) {
    addGoals(totals, match.goals);
    for (const team of [match.home, match.away]) {
      addAppearances(totals, matchday.teams[team], match, team);
    }
  }
}

/**
 * Totals for every player over the given matchdays.
 * Guest goals match no player, so they only count on the scoreboard.
 */
export function buildPlayerStats(players, matchdays) {
  const totals = new Map(players.map((player) => [player.id, emptyTotals(player)]));
  for (const matchday of matchdays) {
    addAwards(totals, matchday);
    addMatches(totals, matchday);
  }
  return [...totals.values()].map((row) => ({ ...row, contributions: row.goals + row.assists }));
}
