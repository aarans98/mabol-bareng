/* Buttons that browse: the calendar, long lists and going back. */
import { render } from '../state/renderer.js';
import { state } from '../state/store.js';
import { closeTeam, selectDay } from './navigation.js';

function toggleCalendar() {
  state.view.isCalendarOpen = !state.view.isCalendarOpen;
  state.view.calendarYear = '';
  render();
}

function toggleList(button) {
  const { list } = button.dataset;
  state.view.expandedLists[list] = !state.view.expandedLists[list];
  render();
}

function toggleHistory() {
  state.view.showFullHistory = !state.view.showFullHistory;
  render();
}

/** Each screen remembers where it was opened from. */
function screenBefore(view) {
  if (view.screen === 'match') return view.matchOpenedFrom || 'matches';
  if (view.screen === 'studio') return view.studioFrom || 'matches';
  return view.returnScreen || 'matches';
}

function goBack() {
  state.view.screen = screenBefore(state.view);
  state.view.matchOpenedFrom = null;
  render();
}

export const screenActions = {
  'toggle-calendar': toggleCalendar,
  'previous-day': () => selectDay(state.view.dayIndex - 1),
  'next-day': () => selectDay(state.view.dayIndex + 1),
  'toggle-list': toggleList,
  'toggle-history': toggleHistory,
  'close-team': closeTeam,
  back: goBack,
};
