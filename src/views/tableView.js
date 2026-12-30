import { monthSummary } from '../domain/league.js';
import { formatMonthYear } from '../shared/format.js';
import { state } from '../state/store.js';
import { chip, emptyLeague, selectedMatchday } from '../ui/components.js';
import { matchdayBar } from './matchdayBar.js';
import { standingsCard } from './standingsCard.js';

function shareButtons(isMonth) {
  const [kind, label] = isMonth
    ? ['month', 'Share monthly table']
    : ['champion', 'Share champion frame'];
  return `<p><button class="btn wide" data-action="open-studio" data-kind="${kind}">${label}</button></p><p><button class="btn pri wide" data-action="open-studio" data-kind="standings" data-subject="${isMonth ? 'month' : 'day'}">Get standings picture</button></p>`;
}

function standings(matchday, isMonth) {
  const shown = isMonth ? monthSummary(state.league, matchday) : matchday;
  if (!shown.matches.length) return '<section class="card pad">No results yet.</section>';
  const plural = shown.dayCount > 1 ? 's' : '';
  const title = isMonth
    ? `${formatMonthYear(matchday.date)}, ${shown.dayCount} matchday${plural}`
    : '';
  return `${standingsCard(shown, true, title)}${shareButtons(isMonth)}`;
}

export function tableView() {
  const matchday = selectedMatchday();
  if (!matchday) return emptyLeague();

  const isMonth = state.view.tableScope === 'month';
  const monthName = formatMonthYear(matchday.date);
  return `${matchdayBar()}<div class="chips">${chip('tableScope', 'day', 'This matchday', !isMonth)}${chip('tableScope', 'month', monthName, isMonth)}</div>${standings(matchday, isMonth)}<p class="mut">Order: points, goal difference, head-to-head, then goals scored.</p>`;
}
