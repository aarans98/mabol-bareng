import { hasResults, isTournament } from '../domain/league.js';
import { buildPlayerStats } from '../domain/playerStats.js';
import { countGoals, findChampions } from '../domain/standings.js';
import { formatDate } from '../shared/format.js';
import { state } from '../state/store.js';
import {
  crest,
  emptyLeague,
  escapedPlayerName,
  selectedMatchday,
  shareButton,
  teamName,
  teamTitle,
} from '../ui/components.js';
import { matchdayBar } from './matchdayBar.js';
import { motmCard } from './motm.js';
import { rankingCard } from './rankingCard.js';
import { standingsCard } from './standingsCard.js';

function nextMatchday() {
  const next = state.league.days.find((matchday) => !hasResults(matchday));
  return `<p class="mut">Next matchday: ${next ? formatDate(next.date) : 'to be announced'}</p>`;
}

function championCard(matchday) {
  const champions = findChampions(matchday);
  if (!champions.length) return '';
  const winners = champions.map(
    (row) =>
      `<div class="champ">${crest(row.team)}<div><b>${teamTitle(row.team)}</b><small>${row.points} pts · ${row.won} wins · ${matchday.teams[row.team].map(escapedPlayerName).join(', ')}</small></div></div>`,
  );
  return `<section class="card"><h2>${isTournament(matchday) ? 'Tournament champion' : 'Champion of the month'}</h2>${winners.join('')}<div class="share"><b>Make a picture to share</b><div>${shareButton('champion', 'Champion team')}${shareButton('player', 'My matchday')}${shareButton('month', 'Monthly table')}</div></div></section>`;
}

/** The summary once something is played, the schedule while something is still to come. */
function matchdayPictures(matchday) {
  const button = (kind, label) =>
    `<button class="btn pri wide summary-btn" data-action="open-studio" data-kind="${kind}">${label}</button>`;
  const isUpcoming = matchday.matches.some((match) => !match.played);
  return [
    hasResults(matchday) && button('summary', 'Get match summary picture'),
    isUpcoming && button('schedule', 'Get match schedule picture'),
    isUpcoming && button('squads', 'Get team squads picture'),
  ]
    .filter(Boolean)
    .join('');
}

function fixtureRow(match, index) {
  const homeGoals = countGoals(match, match.home);
  const awayGoals = countGoals(match, match.away);
  const side = (team, goals, opponentGoals) =>
    `<div class="side ${match.played && goals < opponentGoals ? 'lost' : ''}">${crest(team)}${teamName(team)}<b>${match.played ? goals : ''}</b></div>`;
  return `<button class="match" data-match="${index}"><span class="ft">${match.played ? 'FT' : `M${index + 1}`}</span><span>${side(match.home, homeGoals, awayGoals)}${side(match.away, awayGoals, homeGoals)}</span><span class="arrow">›</span></button>`;
}

export function matchesView() {
  const matchday = selectedMatchday();
  if (!matchday) return emptyLeague();
  if (!matchday.matches.length) {
    return `${matchdayBar()}<section class="card pad"><b>Scheduled: ${formatDate(matchday.date)}</b><p class="mut">Teams and fixtures will be announced.</p></section>`;
  }
  const stats = buildPlayerStats(state.league.players, [matchday]);
  const weekly = (title, metric, listId) =>
    rankingCard({ title, stats, metric, listId, limit: 3, canShare: true });

  return `${matchdayBar()}${nextMatchday()}<div class="grid"><div>${championCard(matchday)}${motmCard(matchday)}<section class="card"><h2>Matches</h2>${matchday.matches.map(fixtureRow).join('')}</section></div>
  <div>${matchdayPictures(matchday)}${standingsCard(matchday, false)}${weekly('Top scorers this month', 'goals', 'weekGoals')}${weekly('Top assists this month', 'assists', 'weekAssists')}</div></div>`;
}
