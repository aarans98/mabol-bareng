/* Turns league data into the standings and ranking pictures. */
import {
  hasResults,
  isTournament,
  matchdayLabel,
  matchdaysInSeason,
  monthSummary,
} from '../../domain/league.js';
import { METRICS } from '../../domain/metrics.js';
import { buildPlayerStats } from '../../domain/playerStats.js';
import { buildStandings, findChampions } from '../../domain/standings.js';
import { describeTeam } from '../../domain/teams.js';
import { formatDate, formatMonthYear } from '../../shared/format.js';

const RANKING_ROWS = 14;

/** One subject for each number players are ranked by. */
export function rankingSubjects(league, season = 'all') {
  const matchdays = matchdaysInSeason(league, season);
  const stats = buildPlayerStats(league.players, matchdays);
  return Object.entries(METRICS).flatMap(([metric, { list, column }]) => {
    const ranked = stats
      .filter((row) => row[metric])
      .sort((a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name));
    if (!ranked.length) return [];
    const rows = ranked
      .slice(0, RANKING_ROWS)
      .map((row) => ({ name: row.name, games: row.played, total: row[metric] }));
    const subtitle = season === 'all' ? 'ALL-TIME' : `SEASON ${season}`;
    const title = list.toUpperCase();
    const unit = column.toUpperCase();
    return [{ id: metric, label: list, poster: 'ranking', title, unit, subtitle, rows }];
  });
}

function standingsSubject(league, id, label, matches, subtitle, leaderIds, legend) {
  const rows = buildStandings(matches).map((row) => ({
    ...row,
    title: describeTeam(league, row.team).name,
    isLeader: leaderIds.includes(row.team),
  }));
  return { id, label, poster: 'standings', subtitle: subtitle.toUpperCase(), legend, rows };
}

/** The table of the chosen matchday, and of its month. */
export function standingsSubjects(league, matchday) {
  const subjects = [];
  if (hasResults(matchday)) {
    const champions = findChampions(matchday).map((row) => row.team);
    const title = isTournament(matchday) ? matchday.title : matchdayLabel(league, matchday);
    const subtitle = `${title} • ${formatDate(matchday.date)}`;
    const leaders = champions.length ? champions : [buildStandings(matchday.matches)[0].team];
    const legend = champions.length ? 'CHAMPIONS' : 'LEADERS';
    subjects.push(
      standingsSubject(league, 'day', 'This matchday', matchday.matches, subtitle, leaders, legend),
    );
  }
  const month = monthSummary(league, matchday);
  if (month.dayCount) {
    const name = formatMonthYear(matchday.date);
    const leader = [buildStandings(month.matches)[0].team];
    subjects.push(standingsSubject(league, 'month', name, month.matches, name, leader, 'LEADERS'));
  }
  return subjects;
}
