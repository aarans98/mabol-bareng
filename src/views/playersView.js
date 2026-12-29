import { buildPlayerStats } from '../domain/playerStats.js';
import { state } from '../state/store.js';
import { chevron, playerLink } from '../ui/components.js';

export function playersView() {
  const rows = buildPlayerStats(state.league.players, state.league.days)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name))
    .map(
      (row) =>
        `<tr class="tap" data-player="${row.id}"><td class="l">${playerLink(row.id)}</td><td>${row.played}</td><td>${row.goals}</td><td>${row.assists}</td><td>${row.wins}</td><td>${row.cleanSheets}</td><td>${row.motm}</td><td>${chevron}</td></tr>`,
    );
  return `<section class="card"><h2>Players <small>all-time</small></h2><div class="scroll"><table class="players"><tr><th class="l">Player</th><th>P</th><th>G</th><th>A</th><th>W</th><th>CS</th><th title="Player of the match">⭐</th><th></th></tr>${rows.join('')}</table></div></section>`;
}
