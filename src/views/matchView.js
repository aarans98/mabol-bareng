/* One match: score, goals in order, both squads. */
import { findPlayer } from '../domain/league.js';
import { countGoals } from '../domain/standings.js';
import { formatDate } from '../shared/format.js';
import { state } from '../state/store.js';
import {
  avatar,
  chevron,
  crest,
  emptyLeague,
  escapedPlayerName,
  playerLink,
  selectedMatchday,
  teamBadge,
  teamName,
  shareButton,
} from '../ui/components.js';

const BACK_LABELS = { profile: 'Back to player', table: 'Back to table' };

function goalRows(match) {
  const running = { [match.home]: 0, [match.away]: 0 };
  return match.goals.map((goal) => {
    running[goal.team]++;
    const assist = goal.assist
      ? `<br><small>Assist: ${escapedPlayerName(goal.assist)}</small>`
      : '';
    const who = `<div>${playerLink(goal.scorer)}${assist}</div>`;
    const isHome = goal.team === match.home;
    return `<div class="goal">${isHome ? who : '<div></div>'}<span class="run">${running[match.home]} - ${running[match.away]}</span>${isHome ? '<div></div>' : who}</div>`;
  });
}

function squadCard(matchday, team) {
  const rows = matchday.teams[team].map((id) => {
    const player = findPlayer(state.league, id);
    if (!player) return '';
    return `<div class="rank tap" data-player="${player.id}">${avatar(player)}${playerLink(id)}<small>${player.gk ? 'Goalkeeper' : ''}</small>${chevron}</div>`;
  });
  return `<section class="card"><h2>${teamBadge(team)} squad</h2>${rows.join('')}</section>`;
}

function matchShare(match) {
  const button = match.played
    ? shareButton('result', 'Make result picture', String(state.view.matchIndex))
    : shareButton('schedule', 'Get match schedule picture');
  return `<div class="share"><div>${button}</div></div>`;
}

export function matchView() {
  const matchday = selectedMatchday();
  const match = matchday?.matches[state.view.matchIndex];
  if (!match) return emptyLeague();

  const score = match.played
    ? `${countGoals(match, match.home)} - ${countGoals(match, match.away)}`
    : 'vs';
  const noGoals = `<p class="pad mut">${match.played ? 'No goals in this match.' : 'Not played yet.'}</p>`;
  const side = (team) => `<span>${crest(team)}${teamName(team)}</span>`;

  return `<p><button class="btn" data-action="back">‹ ${BACK_LABELS[state.view.matchOpenedFrom] || 'Back to matches'}</button></p><section class="card"><div class="big">${side(match.home)}<div><strong>${score}</strong><br>${match.played ? 'Full time' : 'Not played'}<br><small style="color:#b9c4e6">${formatDate(matchday.date)}</small></div>${side(match.away)}</div>
  <h2>Goals</h2>${goalRows(match).join('') || noGoals}${matchShare(match)}</section>
  <div class="grid">${[match.home, match.away].map((team) => squadCard(matchday, team)).join('')}</div>`;
}
