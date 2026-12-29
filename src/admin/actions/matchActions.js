/* Goals, results and the player of the match. */
import { state } from '../../state/store.js';
import { selectedMatchday } from '../../ui/components.js';

function currentMatch() {
  const { matches } = selectedMatchday();
  return matches[Math.min(state.view.adminMatchIndex || 0, matches.length - 1)];
}

export const matchActions = {
  selectTab(tab) {
    state.view.adminTab = tab;
    state.view.goalEntry = null;
  },

  startPreview() {
    state.view.isAdminPreview = true;
  },

  selectMatch(index) {
    Object.assign(state.view, {
      adminMatchIndex: Number(index),
      goalEntry: null,
      swapPlayerId: null,
    });
  },

  /* ----- goals ----- */
  startGoal(team) {
    state.view.goalEntry = { team };
  },

  cancelGoal() {
    state.view.goalEntry = null;
  },

  chooseScorer(id) {
    state.view.goalEntry.scorer = id;
    /* an own goal has no assist */
    if (!id) return matchActions.chooseAssist('');
  },

  chooseAssist(id) {
    const match = currentMatch();
    const { team, scorer } = state.view.goalEntry;
    match.goals.push({ team, scorer, assist: id });
    match.played = true;
    state.view.goalEntry = null;
    return true;
  },

  removeGoal(index) {
    currentMatch().goals.splice(Number(index), 1);
    return true;
  },

  togglePlayed() {
    const match = currentMatch();
    match.played = !match.played;
    return true;
  },

  /* tapping the chosen player again clears the award */
  setMotm(id) {
    const matchday = selectedMatchday();
    matchday.motm = matchday.motm === id ? '' : id;
    return true;
  },
};
