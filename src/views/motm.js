/* Player of the match: one award for each matchday, shown on Matches. */
import { findPlayer, hasResults, teamOfPlayer } from '../domain/league.js';
import { motmOf } from '../domain/motm.js';
import { buildPlayerStats } from '../domain/playerStats.js';
import { state } from '../state/store.js';
import { avatar, playerLink, shareButton, teamName } from '../ui/components.js';

export function motmCard(matchday) {
  const winner = motmOf(matchday);
  const player = hasResults(matchday) && findPlayer(state.league, winner);
  const team = player && teamOfPlayer(matchday, player.id);
  if (!team) return '';
  const day = buildPlayerStats(state.league.players, [matchday]).find(
    (row) => row.id === player.id,
  );
  const tiles = [
    ['Matches', day.played],
    ['Goals', day.goals],
    ['Assists', day.assists],
    ['Wins', day.wins],
    ...(player.gk ? [['Clean sheets', day.cleanSheets]] : []),
  ];
  return `<section class="card motm-card"><h2>⭐ Player of the match</h2><div class="motm">${avatar(player)}<div>${playerLink(player.id)}<small>${teamName(team)}${matchday.motm === winner ? '' : ' · picked from the stats'}</small></div>${shareButton('motm', 'Frame')}</div>
  <div class="tiles">${tiles.map(([label, value]) => `<div><b>${value}</b><small>${label}</small></div>`).join('')}</div></section>`;
}
