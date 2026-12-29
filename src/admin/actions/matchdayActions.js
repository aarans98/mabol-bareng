/* Create, draw and delete matchdays, and change squads. */
import { TEAMS } from '../../config/teams.js';
import { createMatchday } from '../../domain/programSehat.js';
import { MAX_TEAMS } from '../../domain/teams.js';
import { checkTeamNames, createTournamentDay, DEFAULT_TITLE } from '../../domain/tournament.js';
import { findPlayer, teamOfPlayer } from '../../domain/league.js';
import { state } from '../../state/store.js';
import { selectedMatchday } from '../../ui/components.js';
import { showToast } from '../../ui/toast.js';
import { defaultTeamNames } from '../matchdayPanel.js';
import { inputValue, sortMatchdays, refuse } from './shared.js';

function chosenDate({ allowDecember = false } = {}) {
  const date = inputValue('date');
  if (!date) return refuse('Pick a date first');
  if (!allowDecember && date.slice(5, 7) === '12') {
    return refuse('December is for the special tournament');
  }
  return date;
}

/** Adds a finished draw to the league and shows it, replacing a date saved without teams. */
function addMatchday(matchday) {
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

const hasMatchesOn = (date) =>
  state.league.days.some((matchday) => matchday.date === date && matchday.matches.length);

/* nobody is selected until the admin taps them; kept in the players' list order */
const presentIds = () => {
  const present = state.view.presentPlayerIds || [];
  return state.league.players.map((player) => player.id).filter((id) => present.includes(id));
};
const keeperIds = () =>
  state.league.players.filter((player) => player.gk).map((player) => player.id);
const randomInt = (limit) => Math.floor(Math.random() * limit);

/* a redraw must not close the form or clear the chosen date */
const keepNewMatchdayForm = (presentPlayerIds) =>
  Object.assign(state.view, {
    presentPlayerIds,
    isNewMatchdayOpen: true,
    newMatchdayDate: inputValue('date'),
  });

export const matchdayActions = {
  setMode(mode) {
    state.view.newMatchdayMode = mode;
    state.view.isNewMatchdayOpen = true;
  },

  addTeam() {
    const names = state.view.tournamentNames || defaultTeamNames();
    if (names.length >= MAX_TEAMS) return;
    state.view.tournamentNames = [...names, `Team ${names.length + 1}`];
    state.view.isNewMatchdayOpen = true;
  },

  removeTeam(index) {
    const names = state.view.tournamentNames || defaultTeamNames();
    state.view.tournamentNames = names.filter((_, i) => i !== Number(index));
    const icons = [...(state.view.tournamentIcons || [])];
    icons.splice(Number(index), 1);
    state.view.tournamentIcons = icons;
    state.view.isNewMatchdayOpen = true;
  },

  createTournament() {
    const date = chosenDate({ allowDecember: true });
    if (!date) return;
    if (hasMatchesOn(date)) return refuse('That date already has teams');
    const teamNames = state.view.tournamentNames || defaultTeamNames();
    const problem = checkTeamNames(teamNames);
    if (problem) return refuse(problem);
    const matchday = createTournamentDay({
      date,
      title: state.view.tournamentTitle ?? DEFAULT_TITLE,
      teamNames,
      icons: state.view.tournamentIcons,
      playerIds: presentIds(),
      keeperIds: keeperIds(),
      randomInt,
    });
    if (!matchday) return refuse('Select at least one player per team');
    return addMatchday(matchday);
  },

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

  togglePresent(id) {
    const present = state.view.presentPlayerIds || [];
    keepNewMatchdayForm(
      present.includes(id) ? present.filter((other) => other !== id) : [...present, id],
    );
  },

  selectAllPlayers() {
    keepNewMatchdayForm(state.league.players.map((player) => player.id));
  },

  clearPlayers() {
    keepNewMatchdayForm([]);
  },

  /* ----- matchdays ----- */
  swapPlayer(id) {
    const matchday = selectedMatchday();
    const firstId = state.view.swapPlayerId;
    if (!firstId || teamOfPlayer(matchday, firstId) === teamOfPlayer(matchday, id)) {
      state.view.swapPlayerId = firstId === id ? null : id;
      return;
    }
    state.view.swapPlayerId = null;
    if (
      Boolean(findPlayer(state.league, firstId)?.gk) !== Boolean(findPlayer(state.league, id)?.gk)
    ) {
      return refuse('Swap a keeper with a keeper, a field player with a field player');
    }
    const firstSquad = matchday.teams[teamOfPlayer(matchday, firstId)];
    const secondSquad = matchday.teams[teamOfPlayer(matchday, id)];
    const firstAt = firstSquad.indexOf(firstId);
    secondSquad[secondSquad.indexOf(id)] = firstId;
    firstSquad[firstAt] = id;
    return true;
  },

  shuffle() {
    const date = chosenDate();
    if (!date) return;
    if (hasMatchesOn(date)) return refuse('That date already has teams');
    const matchday = createMatchday(date, presentIds(), randomInt, keeperIds());
    if (!matchday) return refuse('Pick exactly 4 keepers and 28 field players (8 per team)');
    return addMatchday(matchday);
  },

  schedule() {
    const date = chosenDate();
    if (!date) return;
    if (state.league.days.some((matchday) => matchday.date === date)) {
      return refuse('That date already exists');
    }
    const matchday = {
      date,
      teams: Object.fromEntries(TEAMS.map((team) => [team, []])),
      matches: [],
    };
    state.league.days.push(matchday);
    sortMatchdays();
    Object.assign(state.view, {
      dayIndex: state.league.days.indexOf(matchday),
      isNewMatchdayOpen: false,
      newMatchdayDate: '',
    });
    showToast('Date saved');
    return true;
  },

  unschedule() {
    if (selectedMatchday().matches.length) return;
    state.league.days.splice(state.view.dayIndex, 1);
    state.view.dayIndex = -1;
    return true;
  },

  deleteMatchday() {
    const { date } = selectedMatchday();
    if (state.view.confirmKey !== date) {
      state.view.confirmKey = date;
      return refuse('Tap again to delete this matchday and its results');
    }
    state.league.days.splice(state.view.dayIndex, 1);
    Object.assign(state.view, {
      dayIndex: -1,
      adminMatchIndex: 0,
      confirmKey: '',
      goalEntry: null,
      swapPlayerId: null,
    });
    showToast('Matchday deleted');
    return true;
  },
};
