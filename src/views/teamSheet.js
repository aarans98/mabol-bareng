/* Bottom sheet with one team's results, opened by tapping a row of the table. */
import { findPlayer, matchdayLabel, hasResults, monthKeyOf } from '../domain/league.js';
import {
  buildStandings,
  countGoals,
  findChampions,
  opponentOf,
  playsIn,
  resultFor,
} from '../domain/standings.js';
import { escapeHtml, formatDate, formatMonthYear } from '../shared/format.js';
import { state } from '../state/store.js';
import {
  chevron,
  crest,
  escapedPlayerName,
  selectedMatchday,
  teamName,
  teamTitle,
} from '../ui/components.js';

const ordinal = (number) => `${number}${['th', 'st', 'nd', 'rd'][number < 4 ? number : 0]}`;

/** The matchdays the sheet covers: the selected one, or its whole month. */
function coveredMatchdays(scope) {
  const selected = selectedMatchday();
  if (scope !== 'month') return [selected];
  return state.league.days.filter(
    (day) => monthKeyOf(day) === monthKeyOf(selected) && hasResults(day),
  );
}

/** Goals, assists and keeper clean sheets made for this team, by player id. */
function contributions(matchdays, team) {
  const totals = new Map();
  const add = (id, key) => {
    if (!findPlayer(state.league, id)) return;
    const row = totals.get(id) || { goals: 0, assists: 0, cleanSheets: 0 };
    row[key]++;
    totals.set(id, row);
  };
  for (const day of matchdays) {
    const keepers = day.teams[team].filter((id) => findPlayer(state.league, id)?.gk);
    for (const match of day.matches.filter((item) => item.played)) {
      if (playsIn(match, team) && !countGoals(match, opponentOf(match, team))) {
        keepers.forEach((id) => add(id, 'cleanSheets'));
      }
      for (const goal of match.goals.filter((item) => item.team === team)) {
        add(goal.scorer, 'goals');
        add(goal.assist, 'assists');
      }
    }
  }
  return totals;
}

const scoreMarks = (goals, assists, cleanSheets) =>
  [goals && `⚽ ${goals}`, assists && `👟 ${assists}`, cleanSheets && `🧤 ${cleanSheets}`]
    .filter(Boolean)
    .join(' ');

function playerChip(id, totals) {
  const { goals = 0, assists = 0, cleanSheets = 0 } = totals.get(id) || {};
  const marks = scoreMarks(goals, assists, cleanSheets);
  return `<button class="chip" data-player="${id}">${escapedPlayerName(id)}${marks ? ` <b>${marks}</b>` : ''}</button>`;
}

function matchRow(day, match, team) {
  const opponent = opponentOf(match, team);
  const result = resultFor(match, team);
  const scorers = match.goals
    .filter((goal) => goal.team === team)
    .map((goal) => escapedPlayerName(goal.scorer))
    .join(', ');
  const position = `${state.league.days.indexOf(day)}:${day.matches.indexOf(match)}`;
  return `<button class="sheet-match" data-history-match="${position}"><span class="form"><i class="${result}">${result}</i></span>${crest(opponent)}<span><b>${countGoals(match, team)} - ${countGoals(match, opponent)}</b> vs ${teamName(opponent)}<small>${scorers || 'No goals'}</small></span>${chevron}</button>`;
}

export function teamSheet({ team, scope }) {
  const matchdays = coveredMatchdays(scope);
  const standings = buildStandings(matchdays.flatMap((day) => day.matches));
  const place = standings.findIndex((row) => row.team === team);
  const row = standings[place];
  const isMonth = scope === 'month';
  const [first] = matchdays;
  const period = isMonth
    ? formatMonthYear(first.date)
    : `${escapeHtml(matchdayLabel(state.league, first))} · ${formatDate(first.date)}`;
  const isChampion = !isMonth && findChampions(first).some((champion) => champion.team === team);

  const matches = matchdays.map((day) => {
    const heading = isMonth ? `<h4>${formatDate(day.date)}</h4>` : '';
    const rows = day.matches
      .filter((match) => match.played && playsIn(match, team))
      .map((match) => matchRow(day, match, team));
    return heading + rows.join('');
  });

  const totals = contributions(matchdays, team);
  const playerIds = isMonth ? [...totals.keys()] : first.teams[team];
  const players = playerIds.map((id) => playerChip(id, totals)).join('');

  return `<header class="sheet-head">${crest(team)}<div><h3 id="sheet-title">${teamTitle(team)}</h3><small>${period}${isChampion ? ' · 🏆 Champions' : ''}</small></div><button class="sheet-close" data-action="close-team" aria-label="Close"></button></header>
  <div class="tiles"><div><b>${ordinal(place + 1)}</b><small>Place</small></div><div><b>${row.points}</b><small>Points</small></div><div><b>${row.won}-${row.drawn}-${row.lost}</b><small>W-D-L</small></div><div><b>${row.goalsFor}-${row.goalsAgainst}</b><small>Goals</small></div></div>
  <h2>Matches</h2>${matches.join('') || '<p class="pad mut">No results yet.</p>'}
  <h2>${isMonth ? 'Goals, assists and clean sheets' : 'Squad'}</h2><p class="hint">⚽ goals · 👟 assists · 🧤 keeper clean sheets</p><div class="people pad">${players || '<span class="mut">None yet.</span>'}</div>`;
}

/** Opens or closes the dialog to match the current view. */
export function syncTeamSheet() {
  const dialog = document.getElementById('sheet');
  const request = state.view.teamSheet;
  if (!request || request.screen !== state.view.screen) {
    if (dialog.open) dialog.close();
    return;
  }
  dialog.innerHTML = teamSheet(request);
  if (!dialog.open) {
    dialog.showModal();
    /* focus the panel, not its first button, so no focus ring appears on open */
    dialog.focus();
  }
}
