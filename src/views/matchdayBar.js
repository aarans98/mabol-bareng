/* Previous / next / calendar control above the matchday screens. */
import { hasResults, listSeasons, matchdayLabel } from '../domain/league.js';
import { escapeHtml, formatDate, formatShortDate } from '../shared/format.js';
import { state } from '../state/store.js';
import { chip, selectedMatchday } from '../ui/components.js';

const SEASON_MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

function calendar(season, seasons) {
  const { league, view } = state;
  const months = SEASON_MONTHS.map((monthName, month) => {
    const prefix = `${season}-${String(month + 1).padStart(2, '0')}`;
    const dates = league.days
      .map((matchday, i) => {
        if (!matchday.date.startsWith(prefix)) return '';
        const label = formatShortDate(matchday.date) + (hasResults(matchday) ? '' : ' · scheduled');
        return chip('dayIndex', i, label, i === view.dayIndex);
      })
      .join('');
    return `<div class="month"><h3>${monthName}</h3>${dates || '<small>To be announced</small>'}</div>`;
  }).join('');
  const tabs = seasons.map((year) => chip('calendarYear', year, `Season ${year}`, year === season));
  return `<div class="card pad"><div class="chips">${tabs.join('')}</div>${months}</div>`;
}

export function matchdayBar() {
  const { league, view } = state;
  const matchday = selectedMatchday();
  const seasons = [...new Set([...listSeasons(league), String(new Date().getFullYear())])].sort();
  const season = seasons.includes(view.calendarYear)
    ? view.calendarYear
    : matchday.date.slice(0, 4);
  const isLast = view.dayIndex >= league.days.length - 1;

  return `<div class="card weekbar"><button data-action="previous-day" aria-label="Previous matchday" ${view.dayIndex ? '' : 'disabled'}>‹</button><button data-action="toggle-calendar" aria-expanded="${Boolean(view.isCalendarOpen)}"><b>${escapeHtml(matchdayLabel(league, matchday))} ▾</b><small>${formatDate(matchday.date)}</small></button><button data-action="next-day" aria-label="Next matchday" ${isLast ? 'disabled' : ''}>›</button></div>
  ${view.isCalendarOpen ? calendar(season, seasons) : ''}`;
}
