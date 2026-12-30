/* The special tournament: its custom teams, and drawing the day. */
import { MAX_TEAMS } from '../../domain/teams.js';
import { checkTeamNames, createTournamentDay, DEFAULT_TITLE } from '../../domain/tournament.js';
import { state } from '../../state/store.js';
import { defaultTeamNames } from '../newMatchdayForm.js';
import {
  addMatchday,
  chosenDate,
  hasMatchesOn,
  keeperIds,
  presentIds,
  randomInt,
} from './newMatchday.js';
import { refuse } from './shared.js';

export const tournamentActions = {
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
};
