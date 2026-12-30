/* Repeatable demo league, shown when there is no data.json. */
import { TEAMS } from '../config/teams.js';
import { createMatchday } from './programSehat.js';
import { createTournamentDay } from './tournament.js';

const NAMES =
  'Andi Budi Candra Dedi Eko Fajar Gilang Hadi Irfan Joko Kiki Lukman Made Nanda Oscar Putra Rizky Surya Teguh Wahyu Agus Bayu Cahyo Doni Erwin Ferry Hendra Ivan Johan Yudi Zaki Rudi';
const DATES = [
  '2025-09-06',
  '2025-10-04',
  '2025-11-08',
  '2026-01-10',
  '2026-02-14',
  '2026-03-14',
  '2026-09-12',
  '2026-10-10',
  '2026-11-07',
  '2026-11-28',
];
const TOURNAMENT_TEAMS = ['Garuda FC', 'Rajawali', 'Harimau', 'Komodo', 'Banteng', 'Elang'];
const UPCOMING_DATE = '2027-01-16';
const GOAL_COUNTS = [0, 0, 1, 1, 2, 3];

/** The same "random" numbers every time, so the sample league never changes. */
function seededRandom(seed) {
  return (limit) => {
    seed = (seed * 16807) % 2147483647;
    return seed % limit;
  };
}

function addRandomGoals(match, squad, team, randomInt) {
  for (let left = GOAL_COUNTS[randomInt(GOAL_COUNTS.length)]; left > 0; left--) {
    const scorer = randomInt(squad.length);
    let assistant = randomInt(squad.length);
    if (scorer === assistant) assistant = (assistant + 1) % squad.length;
    const assist = randomInt(4) ? squad[assistant] : '';
    match.goals.push({ team, scorer: squad[scorer], assist });
  }
}

function playAll(matchday, randomInt) {
  for (const match of matchday.matches) {
    match.played = true;
    for (const team of [match.home, match.away]) {
      addRandomGoals(match, matchday.teams[team], team, randomInt);
    }
  }
  return matchday;
}

function sampleDays(playerIds, keeperIds, randomInt) {
  const days = DATES.map((date) =>
    playAll(createMatchday(date, playerIds, randomInt, keeperIds), randomInt),
  );
  const tournament = createTournamentDay({
    date: '2026-12-12',
    title: '',
    teamNames: TOURNAMENT_TEAMS,
    playerIds,
    keeperIds: [...keeperIds, 'p1', 'p2'],
    randomInt,
  });
  const upcoming = {
    date: UPCOMING_DATE,
    teams: Object.fromEntries(TEAMS.map((team) => [team, []])),
    matches: [],
  };
  return [...days, playAll(tournament, randomInt), upcoming];
}

export function createSampleLeague() {
  const players = NAMES.split(' ').map((name, i) => ({ id: `p${i}`, name, gk: i % 8 === 0 }));
  const playerIds = players.map((player) => player.id);
  const keeperIds = players.filter((player) => player.gk).map((player) => player.id);
  return { version: 1, players, days: sampleDays(playerIds, keeperIds, seededRandom(7)) };
}
