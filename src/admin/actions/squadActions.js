/* Changing who is in which team, before any result is saved. */
import { findPlayer, teamOfPlayer } from '../../domain/league.js';
import { state } from '../../state/store.js';
import { selectedMatchday } from '../../ui/components.js';
import { refuse } from './shared.js';

const isKeeper = (id) => Boolean(findPlayer(state.league, id)?.gk);

/** The two players change places, each taking the other's spot in the list. */
function swapPlaces(matchday, firstId, secondId) {
  const firstSquad = matchday.teams[teamOfPlayer(matchday, firstId)];
  const secondSquad = matchday.teams[teamOfPlayer(matchday, secondId)];
  const firstAt = firstSquad.indexOf(firstId);
  secondSquad[secondSquad.indexOf(secondId)] = firstId;
  firstSquad[firstAt] = secondId;
}

export const squadActions = {
  moveToTeam(team) {
    const matchday = selectedMatchday();
    const id = state.view.swapPlayerId;
    state.view.swapPlayerId = null;
    const from = teamOfPlayer(matchday, id);
    if (!from || from === team) return;
    matchday.teams[from] = matchday.teams[from].filter((other) => other !== id);
    matchday.teams[team].push(id);
    return true;
  },

  /* the first tap picks a player, the second swaps them with one from another team */
  swapPlayer(id) {
    const matchday = selectedMatchday();
    const firstId = state.view.swapPlayerId;
    if (!firstId || teamOfPlayer(matchday, firstId) === teamOfPlayer(matchday, id)) {
      state.view.swapPlayerId = firstId === id ? null : id;
      return;
    }
    state.view.swapPlayerId = null;
    if (isKeeper(firstId) !== isKeeper(id)) {
      return refuse('Swap a keeper with a keeper, a field player with a field player');
    }
    swapPlaces(matchday, firstId, id);
    return true;
  },
};
