/* Helpers for the actions that draw or save a new matchday. */
import { state } from '../../state/store.js';
import { showToast } from '../../ui/toast.js';
import { inputValue, sortMatchdays, refuse } from './shared.js';

export function chosenDate({ allowDecember = false } = {}) {
  const date = inputValue('date');
  if (!date) return refuse('Pick a date first');
  if (!allowDecember && date.slice(5, 7) === '12') {
    return refuse('December is for the special tournament');
  }
  return date;
}

/** Adds a finished draw to the league and shows it, replacing a date saved without teams. */
export function addMatchday(matchday) {
  const { days } = state.league;
  const existing = days.findIndex((other) => other.date === matchday.date);
  if (existing >= 0) days.splice(existing, 1);
  days.push(matchday);
  sortMatchdays();
  Object.assign(state.view, {
    dayIndex: state.league.days.indexOf(matchday),
    adminMatchIndex: 0,
    isNewMatchdayOpen: false,
    newMatchdayDate: '',
    presentPlayerIds: [],
    playerSearch: '',
    goalEntry: null,
    swapPlayerId: null,
  });
  showToast('Teams are ready');
  return true;
}

export const hasMatchesOn = (date) =>
  state.league.days.some((matchday) => matchday.date === date && matchday.matches.length);

/* nobody is selected until the admin taps them; kept in the players' list order */
export const presentIds = () => {
  const present = state.view.presentPlayerIds || [];
  return state.league.players.map((player) => player.id).filter((id) => present.includes(id));
};
export const keeperIds = () =>
  state.league.players.filter((player) => player.gk).map((player) => player.id);
export const randomInt = (limit) => Math.floor(Math.random() * limit);

/* a redraw must not close the form or clear the chosen date */
export const keepNewMatchdayForm = (presentPlayerIds) =>
  Object.assign(state.view, {
    presentPlayerIds,
    isNewMatchdayOpen: true,
    newMatchdayDate: inputValue('date'),
  });
