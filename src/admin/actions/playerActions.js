/* Register, edit and filter players. */
import { findPlayer, teamOfPlayer } from '../../domain/league.js';
import { state } from '../../state/store.js';
import { showToast } from '../../ui/toast.js';
import { PROFILE_FIELDS } from '../playersPanel.js';
import { inputValue, refuse } from './shared.js';

export const playerActions = {
  /* ----- players ----- */
  addPlayers() {
    const taken = new Set(state.league.players.map((player) => player.name.toLowerCase()));
    const names = [];
    for (const name of inputValue('pname')
      .split(',')
      .map((part) => part.trim())) {
      if (name && !taken.has(name.toLowerCase())) {
        taken.add(name.toLowerCase());
        names.push(name);
      }
    }
    if (!names.length) return refuse('Type a new name');
    const isKeeper = inputValue('role') === 'gk';
    names.forEach((name, i) =>
      state.league.players.push({ id: `p${Date.now()}${i}`, name, gk: isKeeper }),
    );
    showToast(`${names.length} added`);
    return true;
  },

  setRosterRole(role) {
    state.view.rosterRole = role;
  },

  editPlayer(id) {
    state.view.editingPlayerId = state.view.editingPlayerId === id ? '' : id;
  },

  saveProfile() {
    const player = findPlayer(state.league, state.view.editingPlayerId);
    const name = inputValue('f-name').trim();
    const isTaken = state.league.players.some(
      (other) => other !== player && other.name.toLowerCase() === name.toLowerCase(),
    );
    if (!name || isTaken) return refuse('Use a name nobody else has');
    player.name = name;
    for (const [field] of PROFILE_FIELDS) player[field] = inputValue(`f-${field}`).trim();
    player.gk = inputValue('f-gk') === 'gk';
    showToast('Profile saved');
    return true;
  },

  removePlayer() {
    const id = state.view.editingPlayerId;
    if (state.league.days.some((matchday) => teamOfPlayer(matchday, id))) {
      return refuse('This player is in a matchday, so their record is kept');
    }
    state.league.players = state.league.players.filter((player) => player.id !== id);
    state.view.editingPlayerId = '';
    showToast('Player removed');
    return true;
  },
};
