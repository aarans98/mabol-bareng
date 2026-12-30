/* The squads of the chosen matchday, where players can still be swapped. */
import { findPlayer, hasResults, isTournament } from '../domain/league.js';
import { state } from '../state/store.js';
import { escapedPlayerName, teamBadge } from '../ui/components.js';
import { adminButton, keeperMark } from './components.js';

/** A chip per player: tappable until the first result is saved. */
function members(squad, isLocked) {
  return squad.map((id) => {
    const label = escapedPlayerName(id) + keeperMark(id);
    return isLocked
      ? `<span class="chip">${label}</span>`
      : adminButton('swapPlayer', id, label, state.view.swapPlayerId === id);
  });
}

function column(matchday, team, isLocked) {
  const squad = matchday.teams[team];
  const hasKeeper = squad.some((id) => findPlayer(state.league, id)?.gk);
  const size = isTournament(matchday) ? `${squad.length}` : `${squad.length}/8`;
  const canMove = isTournament(matchday) && !isLocked && state.view.swapPlayerId;
  const move = canMove ? adminButton('moveToTeam', team, 'Move here', false, 'btn small') : '';
  return `<div>${teamBadge(team)}<small>${size} players${hasKeeper ? '' : ', no keeper'}</small>${members(squad, isLocked).join('')}${move}</div>`;
}

function hint(matchday, isLocked) {
  if (isLocked) return 'locked once a result is saved';
  return isTournament(matchday)
    ? 'tap two names to swap, or one name then Move here'
    : 'tap two names to swap them';
}

/** Squads can be changed only until the first result is saved. */
export function squadsCard(matchday) {
  const isLocked = hasResults(matchday);
  const columns = Object.keys(matchday.teams).map((team) => column(matchday, team, isLocked));
  return `<section class="card"><h2>Squads <small>${hint(matchday, isLocked)}</small></h2><div class="squads">${columns.join('')}</div></section>`;
}
