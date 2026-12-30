/* Team honours and player leaders for a season or all time. */
import { TEAMS } from '../config/teams.js';
import { hasResults, isTournament, listSeasons, matchdaysInSeason } from '../domain/league.js';
import { buildPlayerStats } from '../domain/playerStats.js';
import { buildStandings, countGoals, findChampions, opponentOf } from '../domain/standings.js';
import { state } from '../state/store.js';
import { chip, emptyLeague, teamBadge } from '../ui/components.js';
import { rankingCard } from './rankingCard.js';

const LEADERBOARDS = {
  goals: 'Goals',
  assists: 'Assists',
  contributions: 'Goals + assists',
  wins: 'Most wins',
  cleanSheets: 'Keeper clean sheets',
  titles: 'Monthly titles',
  motm: 'Player of the match',
};

/** Titles, wins, goals and clean sheets for the four colour teams. */
function countHonours(matchdays) {
  const honours = TEAMS.map((team) => ({
    team,
    titles: 0,
    wins: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    cleanSheets: 0,
  }));
  const honoursOf = (team) => honours.find((row) => row.team === team);
  /* honours belong to the four colour teams; tournaments have their own teams */
  for (const matchday of matchdays.filter((day) => !isTournament(day))) {
    addCleanSheets(matchday, honoursOf);
    addResults(matchday, honoursOf);
  }
  return honours.sort((a, b) => b.titles - a.titles || b.wins - a.wins);
}

function addCleanSheets(matchday, honoursOf) {
  for (const match of matchday.matches.filter((item) => item.played)) {
    for (const team of [match.home, match.away]) {
      if (!countGoals(match, opponentOf(match, team))) honoursOf(team).cleanSheets++;
    }
  }
}

function addResults(matchday, honoursOf) {
  for (const champion of findChampions(matchday)) honoursOf(champion.team).titles++;
  for (const standing of buildStandings(matchday.matches)) {
    const row = honoursOf(standing.team);
    row.wins += standing.won;
    row.goalsFor += standing.goalsFor;
    row.goalsAgainst += standing.goalsAgainst;
  }
}

function teamHonours(matchdays) {
  const rows = countHonours(matchdays).map(
    (row) =>
      `<tr><td class="l">${teamBadge(row.team)}</td><td class="pts">${row.titles}</td><td>${row.wins}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td><td>${row.cleanSheets}</td></tr>`,
  );
  return `<section class="card"><h2>Team honours</h2><div class="scroll"><table><tr><th class="l">Team</th><th>Monthly titles</th><th>Match wins</th><th>GF</th><th>GA</th><th>CS</th></tr>${rows.join('')}</table></div></section>`;
}

export function statsView() {
  const { league, view } = state;
  if (!league.days.length) return emptyLeague();

  const seasons = listSeasons(league);
  if (view.statsSeason !== 'all' && !seasons.includes(view.statsSeason)) {
    view.statsSeason =
      seasons.find((season) => matchdaysInSeason(league, season).some(hasResults)) || seasons[0];
  }
  const matchdays = matchdaysInSeason(league, view.statsSeason);
  const stats = buildPlayerStats(league.players, matchdays);
  const tabs = seasons.map((season) =>
    chip('statsSeason', season, `Season ${season}`, view.statsSeason === season),
  );
  const leaders = Object.entries(LEADERBOARDS).map(([metric, title]) =>
    rankingCard({ title, stats, metric, limit: 5 }),
  );

  return `<div class="chips">${tabs.join('')}${chip('statsSeason', 'all', 'All-time', view.statsSeason === 'all')}</div>
  <button class="btn pri wide summary-btn" data-action="open-studio" data-kind="ranking">Get season leaders picture</button>
  ${teamHonours(matchdays)}<div class="grid">${leaders.join('')}</div>`;
}
