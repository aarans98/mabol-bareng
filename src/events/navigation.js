/* Moving between screens, matchdays and the team sheet. */
import { render } from '../state/renderer.js';
import { state } from '../state/store.js';
import { syncTeamSheet } from '../views/teamSheet.js';

export function goTo(screen, changes = {}) {
  Object.assign(state.view, { screen, ...changes });
  render();
  scrollTo(0, 0);
}

export function selectDay(dayIndex) {
  Object.assign(state.view, {
    dayIndex,
    adminMatchIndex: 0,
    isCalendarOpen: false,
    expandedLists: {},
  });
  render();
}

/** Remembers the sheet, so coming back from a match or player opens it again. */
export function openTeam(team) {
  const { screen, tableScope } = state.view;
  const scope = screen === 'table' && tableScope === 'month' ? 'month' : 'day';
  state.view.teamSheet = { team, scope, screen };
  syncTeamSheet();
}

export function closeTeam() {
  state.view.teamSheet = null;
  syncTeamSheet();
}
