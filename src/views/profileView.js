/* One player: totals, season by season, and every match they played. */
import {
  findPlayer,
  hasResults,
  listSeasons,
  matchdayLabel,
  matchdaysInSeason,
  teamOfPlayer,
} from '../domain/league.js';
import { motmOf } from '../domain/motm.js';
import { buildPlayerStats } from '../domain/playerStats.js';
import { countGoals, findChampions, opponentOf, playsIn, resultFor } from '../domain/standings.js';
import { escapeHtml, formatDate } from '../shared/format.js';
import { state } from '../state/store.js';
import {
  avatar,
  chip,
  crest,
  emptyLeague,
  shareButton,
  teamName,
  teamTitle,
} from '../ui/components.js';

const HISTORY_PREVIEW = 5;
const plural = (count, word) => count && `${count} ${word}${count > 1 ? 's' : ''}`;

const statsFor = (player, matchdays) =>
  buildPlayerStats(state.league.players, matchdays).find((row) => row.id === player.id);

function seasonTable(player) {
  const row = (label, totals) =>
    `<tr><td class="l">${label}</td><td>${totals.played}</td><td>${totals.goals}</td><td>${totals.assists}</td><td>${totals.wins}</td><td>${totals.titles}</td><td>${totals.motm}</td>${player.gk ? `<td>${totals.cleanSheets}</td>` : ''}</tr>`;
  const seasons = listSeasons(state.league).map((season) =>
    row(season, statsFor(player, matchdaysInSeason(state.league, season))),
  );
  return `<section class="card"><h2>By season</h2><div class="scroll"><table><tr><th class="l">Season</th><th>P</th><th>G</th><th>A</th><th>W</th><th>Titles</th><th>⭐</th>${player.gk ? '<th>CS</th>' : ''}</tr>${seasons.join('')}${row('All time', statsFor(player, state.league.days))}</table></div></section>`;
}

function historyMatch(player, team, match, dayIndex, matchIndex) {
  const opponent = opponentOf(match, team);
  const result = resultFor(match, team);
  const goals = match.goals.filter((goal) => goal.scorer === player.id).length;
  const assists = match.goals.filter((goal) => goal.assist === player.id).length;
  const contribution = [
    plural(goals, 'goal'),
    plural(assists, 'assist'),
  ].filter(Boolean);
  return `<button class="hmatch" data-history-match="${dayIndex}:${matchIndex}"><span class="form"><i class="${result}">${result}</i></span><span>${countGoals(match, team)} - ${countGoals(match, opponent)} vs ${teamName(opponent)}</span><em>${contribution.join(', ')}</em></button>`;
}

function historyDay(player, matchday) {
  const team = teamOfPlayer(matchday, player.id);
  const dayIndex = state.league.days.indexOf(matchday);
  const isChampion = findChampions(matchday).some((row) => row.team === team);
  const matches = matchday.matches.map((match, i) =>
    match.played && playsIn(match, team) ? historyMatch(player, team, match, dayIndex, i) : '',
  );
  return `<div class="hday"><h3>${crest(team)}<span>${escapeHtml(matchdayLabel(state.league, matchday))} · ${formatDate(matchday.date)}<small>${teamTitle(team)}${isChampion ? ' · Champions of the month' : ''}${motmOf(matchday) === player.id ? ' · ⭐ Player of the match' : ''}</small></span></h3>${matches.join('')}</div>`;
}

export function profileView() {
  const { league, view } = state;
  const player = findPlayer(league, view.playerId);
  if (!player) return emptyLeague();

  const season = view.profileSeason || 'all';
  const matchdays = matchdaysInSeason(league, season);
  const totals = statsFor(player, matchdays);
  const tiles = [
    ['Matches', totals.played],
    ['Goals', totals.goals],
    ['Assists', totals.assists],
    ['Wins', totals.wins],
    ['Monthly titles', totals.titles],
    ['⭐ Player of the match', totals.motm],
    ...(player.gk ? [['Clean sheets', totals.cleanSheets]] : []),
  ];
  const played = matchdays
    .filter((matchday) => hasResults(matchday) && teamOfPlayer(matchday, player.id))
    .reverse();
  const visible = view.showFullHistory ? played : played.slice(0, HISTORY_PREVIEW);
  const history = visible.map((matchday) => historyDay(player, matchday)).join('');
  const details = [
    player.nickname && escapeHtml(player.nickname),
    player.gk ? 'Goalkeeper' : 'Field player',
    player.position && escapeHtml(player.position),
    player.number && `#${escapeHtml(player.number)}`,
    totals.motm && `⭐ Player of the match ×${totals.motm}`,
  ];
  const seasonChips = ['all', ...listSeasons(league)].map((year) =>
    chip('profileSeason', year, year === 'all' ? 'All time' : year, year === season),
  );
  const toggle =
    played.length > HISTORY_PREVIEW
      ? `<button class="more" data-action="toggle-history">${view.showFullHistory ? 'Show less' : `Show all ${played.length} matchdays`}</button>`
      : '';

  return `<p><button class="btn" data-action="back">‹ Back</button></p><section class="card"><div class="hero">${avatar(player)}<div><h2>${escapeHtml(player.name)}</h2><small>${details.filter(Boolean).join(' · ')}</small></div></div>
  <div class="chips pad">${seasonChips.join('')}</div>
  <div class="share"><div>${shareButton('player-stats', 'Make stats picture')}</div></div><div class="tiles">${tiles.map(([label, value]) => `<div><b>${value}</b><small>${label}</small></div>`).join('')}</div></section>
  ${seasonTable(player)}
  <section class="card"><h2>Match history</h2>${history || '<p class="pad mut">No matches yet for this season.</p>'}${toggle}</section>`;
}
