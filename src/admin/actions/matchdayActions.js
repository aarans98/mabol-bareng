/* Draw, schedule and delete matchdays, and tick who is playing. */
import { TEAMS } from '../../config/teams.js';
import { createMatchday } from '../../domain/programSehat.js';
import { state } from '../../state/store.js';
import { selectedMatchday } from '../../ui/components.js';
import { showToast } from '../../ui/toast.js';
import {
  addMatchday,
  chosenDate,
  hasMatchesOn,
  keepNewMatchdayForm,
  keeperIds,
  presentIds,
  randomInt,
} from './newMatchday.js';
import { refuse, sortMatchdays } from './shared.js';

export const matchdayActions = {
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
