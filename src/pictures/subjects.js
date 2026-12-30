/* Turns league data into what each kind of picture shows. */
import {
  findPlayer,
  hasResults,
  listSeasons,
  matchdayLabel,
  matchdayNumber,
  isTournament,
  matchdaysInSeason,
  playerName,
  teamOfPlayer,
} from '../domain/league.js';
import { METRICS } from '../domain/metrics.js';
import { describeTeam } from '../domain/teams.js';
import { motmOf } from '../domain/motm.js';
import { buildPlayerStats } from '../domain/playerStats.js';
import { buildStandings, countGoals, findChampions } from '../domain/standings.js';
import { formatDate } from '../shared/format.js';
import { rankingSubjects, standingsSubjects } from './night/subjects.js';

/** Kinds offered in the studio. 'player-stats' is opened from a player page instead. */
export const PICTURE_KINDS = {
  champion: 'Champion team',
  ...Object.fromEntries(Object.entries(METRICS).map(([key, { name }]) => [key, name])),
  player: 'My matchday',
  motm: 'Player of the match',
  month: 'Monthly table',
  schedule: 'Match schedule',
  squads: 'Team squads',
  summary: 'Match summary',
  result: 'Match result',
  standings: 'Standings',
  ranking: 'Season leaders',
};
const MAX_SEASON_ROWS = 4;

/** What a picture needs to know about the team it is about. */
function teamFields(league, team) {
  const { title, accent, ink } = describeTeam(league, team);
  return { team, teamTitle: title, accent, ink };
}

function playerStatsSubjects(league, playerId, season = 'all') {
  const player = findPlayer(league, playerId);
  if (!player) return [];
  const statsIn = (year) =>
    buildPlayerStats(league.players, matchdaysInSeason(league, year)).find(
      (row) => row.id === player.id,
    );
  const totals = statsIn(season);
  const seasons =
    season === 'all'
      ? listSeasons(league)
          .reverse()
          .map((year) => [year, statsIn(year)])
          .filter(([, stats]) => stats.played)
          .slice(-MAX_SEASON_ROWS)
      : [];
  return [
    {
      id: player.id,
      label: player.name,
      name: player.name,
      role: player.gk ? 'Goalkeeper' : 'Field player',
      season: season === 'all' ? 'All-time stats' : `Season ${season}`,
      tiles: [
        [totals.played, 'Matches'],
        [totals.goals, 'Goals'],
        [totals.assists, 'Assists'],
        [totals.wins, 'Wins'],
        [totals.titles, 'Monthly titles'],
        player.gk
          ? [totals.cleanSheets, 'Clean sheets']
          : [totals.goals + totals.assists, 'Goals + assists'],
      ],
      seasons,
    },
  ];
}

/** One match as the summary and schedule list it; a match still to come has no score. */
function matchRow(league, match) {
  const scorers = (team) =>
    match.goals
      .filter((goal) => goal.team === team)
      .map((goal) => {
        const assist = goal.assist ? ` (${playerName(league, goal.assist)})` : '';
        return playerName(league, goal.scorer) + assist;
      });
  return {
    home: match.home,
    away: match.away,
    homeName: describeTeam(league, match.home).name,
    awayName: describeTeam(league, match.away).name,
    ...(match.played && {
      homeScore: countGoals(match, match.home),
      awayScore: countGoals(match, match.away),
    }),
    homeGoals: match.played ? scorers(match.home) : [],
    awayGoals: match.played ? scorers(match.away) : [],
  };
}

/** The day's played matches for the summary, or the ones still to come for the schedule. */
function matchdaySubject(league, matchday, week, isSchedule) {
  return {
    id: isSchedule ? 'schedule' : 'summary',
    poster: 'summary',
    isSchedule,
    label: isSchedule ? 'Upcoming matches' : 'All matches',
    headline: isTournament(matchday) ? matchday.title : '',
    no: matchdayNumber(league, matchday),
    date: matchday.date,
    week,
    matches: matchday.matches
      .filter((match) => match.played !== isSchedule)
      .map((match) => matchRow(league, match)),
  };
}

/** Everyone by team, goalkeepers first: all teams together, then each team alone. */
function squadSubjects(league, matchday, week) {
  const teams = Object.entries(matchday.teams).map(([team, ids]) => ({
    team,
    name: describeTeam(league, team).title,
    players: ids
      .map((id) => ({
        name: playerName(league, id),
        isKeeper: Boolean(findPlayer(league, id)?.gk),
      }))
      .sort((a, b) => b.isKeeper - a.isKeeper),
  }));
  const squads = (id, label, title, shown) => ({
    id,
    poster: 'squads',
    label,
    title,
    week,
    teams: shown,
  });
  return [
    squads('all', 'All teams', 'Team squads', teams),
    ...teams.map((squad) => squads(squad.team, squad.name, 'Team squad', [squad])),
  ];
}

/** Each played match of the day, for the single result picture. */
function resultSubjects(league, matchday, week) {
  const places = matchday.matches.flatMap((match, place) => (match.played ? [place] : []));
  return matchdaySubject(league, matchday, week, false).matches.map((match, i) => ({
    id: String(places[i]),
    label: `${match.homeName} ${match.homeScore}-${match.awayScore} ${match.awayName}`,
    poster: 'result',
    match,
    week,
  }));
}

function championSubjects(league, matchday, week) {
  return findChampions(matchday).map((row) => ({
    id: row.team,
    label: describeTeam(league, row.team).title,
    ...teamFields(league, row.team),
    ...(describeTeam(league, row.team).isCustom && { teamTitle: 'Champions' }),
    name: describeTeam(league, row.team).title.toUpperCase(),
    kicker: isTournament(matchday) ? 'TOURNAMENT CHAMPIONS' : 'CHAMPIONS OF THE MONTH',
    hero: row.points,
    heroLabel: 'POINTS',
    stats: [
      [row.won, 'Wins'],
      [row.goalsFor, 'Scored'],
      [row.goalsAgainst, 'Conceded'],
    ],
    squad: matchday.teams[row.team].map((id) => findPlayer(league, id)?.name || ''),
    week,
  }));
}

/** What a player did that day; only what is above zero can go on the poster. */
function playerBadges(row, hidden) {
  return [
    ['goals', 'Goal'],
    ['assists', 'Assist'],
    ['cleanSheets', 'Clean sheet'],
  ]
    .filter(([key]) => row[key])
    .map(([key, unit]) => ({
      key,
      value: row[key],
      label: unit + (row[key] > 1 ? 's' : ''),
      isShown: !hidden.includes(key),
    }));
}

/** The day's leader in one of the METRICS (ties give several), or anyone who played. */
function weeklyPlayerSubjects(league, matchday, week, kind, hidden) {
  const stats = buildPlayerStats(league.players, [matchday]);
  const table = buildStandings(matchday.matches);
  const champions = findChampions(matchday);
  const best = Math.max(0, ...stats.map((row) => row[kind] || 0));
  const chosen = stats.filter((row) =>
    kind === 'player' ? row.played : best && row[kind] === best,
  );

  return chosen.map((row) => {
    const team = teamOfPlayer(matchday, row.id);
    const place = table.findIndex((standing) => standing.team === team) + 1;
    const base = {
      id: row.id,
      label: `${row.name} (${describeTeam(league, team).name})`,
      ...teamFields(league, team),
      name: row.name,
      week,
    };
    if (kind === 'player') {
      const isChampion = champions.some((champion) => champion.team === team);
      return {
        ...base,
        badges: playerBadges(row, hidden),
        kicker: isChampion
          ? 'MONTHLY CHAMPION'
          : `${describeTeam(league, team).title.toUpperCase()} • PLACE ${place}`,
        hero: row.wins,
        heroLabel: row.wins === 1 ? 'WIN' : 'WINS',
      };
    }
    const { name, one, many } = METRICS[kind];
    return {
      ...base,
      kicker: `${name.toUpperCase()} OF THE MONTH`,
      hero: best,
      heroLabel: (best > 1 ? many : one).toUpperCase(),
    };
  });
}

/** The matchday's award winner, with that day's numbers. */
function motmSubjects(league, matchday, week, hidden) {
  return weeklyPlayerSubjects(league, matchday, week, 'player', hidden)
    .filter((subject) => subject.id === motmOf(matchday))
    .map((subject) => ({ ...subject, kicker: 'PLAYER OF THE MATCH' }));
}

/** Everyone or everything that can go on the current picture. */
export function pictureSubjects(league, view) {
  const matchday = league.days[view.dayIndex];
  const kind = view.pictureKind || 'goals';
  if (kind === 'player-stats')
    return playerStatsSubjects(league, view.playerId, view.profileSeason || 'all');
  if (kind === 'ranking') return rankingSubjects(league, view.rankingSeason || 'all');
  if (!matchday) return [];
  if (kind === 'standings') return standingsSubjects(league, matchday);
  if (kind === 'month') return standingsSubjects(league, matchday).filter((subject) => subject.id === 'month');
  const week = `${matchdayLabel(league, matchday)} • ${formatDate(matchday.date)}`;
  if (kind === 'schedule') {
    const isUpcoming = matchday.matches.some((match) => !match.played);
    return isUpcoming ? [matchdaySubject(league, matchday, week, true)] : [];
  }
  if (kind === 'squads')
    return matchday.matches.length ? squadSubjects(league, matchday, week) : [];
  if (!hasResults(matchday)) return [];
  if (kind === 'summary') return [matchdaySubject(league, matchday, week, false)];
  if (kind === 'result') return resultSubjects(league, matchday, week);
  if (kind === 'motm') return motmSubjects(league, matchday, week, view.hiddenStats || []);
  if (kind === 'champion') return championSubjects(league, matchday, week);
  return weeklyPlayerSubjects(league, matchday, week, kind, view.hiddenStats || []);
}
