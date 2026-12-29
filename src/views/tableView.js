import { monthSummary } from '../domain/league.js';
import { formatMonthYear } from '../shared/format.js';
import { state } from '../state/store.js';
import { chip, emptyLeague, selectedMatchday } from '../ui/components.js';
import { matchdayBar } from './matchdayBar.js';
import { standingsCard } from './standingsCard.js';

export function tableView() {
  const matchday = selectedMatchday();
  if (!matchday) return emptyLeague();

  const isMonth = state.view.tableScope === 'month';
  const shown = isMonth ? monthSummary(state.league, matchday) : matchday;
  const monthName = formatMonthYear(matchday.date);
  const title = isMonth
    ? `${monthName}, ${shown.dayCount} matchday${shown.dayCount > 1 ? 's' : ''}`
    : '';
  const table = shown.matches.length
    ? `${standingsCard(shown, true, title)}<p><button class="btn wide" data-action="open-studio" data-kind="${isMonth ? 'month' : 'champion'}">${isMonth ? 'Share monthly table' : 'Share champion frame'}</button></p><p><button class="btn pri wide" data-action="open-studio" data-kind="standings" data-subject="${isMonth ? 'month' : 'day'}">Get standings picture</button></p>`
    : '<section class="card pad">No results yet.</section>';

  return `${matchdayBar()}<div class="chips">${chip('tableScope', 'day', 'This matchday', !isMonth)}${chip('tableScope', 'month', monthName, isMonth)}</div>${table}<p class="mut">Order: points, goal difference, head-to-head, then goals scored.</p>`;
}
