/* Program Sehat format: squads are reshuffled every matchday, single round robin. */
import { TEAMS } from '../config/teams.js';
import { shuffle } from './shuffle.js';

const FIXTURES = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
];
const SQUAD_SIZE = { keepers: 1, fieldPlayers: 7 };

function drawSquads(keepers, fieldPlayers, randomInt) {
  const teams = Object.fromEntries(TEAMS.map((team) => [team, []]));
  const fieldCount = Object.fromEntries(TEAMS.map((team) => [team, 0]));
  const drawOrder = shuffle([...TEAMS], randomInt);
  keepers.forEach((id, i) => teams[drawOrder[i]].push(id));
  for (const id of fieldPlayers) {
    const [team] = drawOrder
      .filter((name) => fieldCount[name] < SQUAD_SIZE.fieldPlayers)
      .sort((a, b) => teams[a].length - teams[b].length);
    teams[team].push(id);
    fieldCount[team]++;
  }
  return teams;
}

const fixtures = () =>
  FIXTURES.map(([home, away]) => ({
    home: TEAMS[home],
    away: TEAMS[away],
    played: false,
    goals: [],
  }));

/**
 * Draws new teams and fixtures.
 * @param {string} date ISO date of the matchday
 * @param {string[]} playerIds everyone in the draw
 * @param {(limit: number) => number} randomInt returns 0 to limit - 1
 * @param {string[]} keeperIds which of the players are goalkeepers
 * @returns the matchday, or null unless there are exactly 4 keepers and 28 field players
 */
export function createMatchday(date, playerIds, randomInt, keeperIds = []) {
  const keepers = shuffle(
    playerIds.filter((id) => keeperIds.includes(id)),
    randomInt,
  );
  const fieldPlayers = shuffle(
    playerIds.filter((id) => !keeperIds.includes(id)),
    randomInt,
  );
  const isFull =
    keepers.length === TEAMS.length * SQUAD_SIZE.keepers &&
    fieldPlayers.length === TEAMS.length * SQUAD_SIZE.fieldPlayers;
  if (!isFull) return null;
  return { date, teams: drawSquads(keepers, fieldPlayers, randomInt), matches: fixtures() };
}
