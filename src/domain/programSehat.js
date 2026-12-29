/* Program Sehat format: squads are reshuffled every matchday, single round robin. */
import { TEAMS } from '../config/teams.js';

const FIXTURES = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
];
export const SQUAD_SIZE = { keepers: 1, fieldPlayers: 7 };

/**
 * Draws new teams and fixtures.
 * @param {string} date ISO date of the matchday
 * @param {string[]} playerIds everyone in the draw
 * @param {(limit: number) => number} randomInt returns 0 to limit - 1
 * @param {string[]} keeperIds which of the players are goalkeepers
 * @returns the matchday, or null unless there are exactly 4 keepers and 28 field players
 */
export function createMatchday(date, playerIds, randomInt, keeperIds = []) {
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const keepers = shuffle(playerIds.filter((id) => keeperIds.includes(id)));
  const fieldPlayers = shuffle(playerIds.filter((id) => !keeperIds.includes(id)));
  if (
    keepers.length !== TEAMS.length * SQUAD_SIZE.keepers ||
    fieldPlayers.length !== TEAMS.length * SQUAD_SIZE.fieldPlayers
  ) {
    return null;
  }

  const teams = Object.fromEntries(TEAMS.map((team) => [team, []]));
  const fieldCount = Object.fromEntries(TEAMS.map((team) => [team, 0]));
  const drawOrder = shuffle([...TEAMS]);
  keepers.forEach((id, i) => teams[drawOrder[i]].push(id));
  fieldPlayers.forEach((id) => {
    const [team] = drawOrder
      .filter((name) => fieldCount[name] < SQUAD_SIZE.fieldPlayers)
      .sort((a, b) => teams[a].length - teams[b].length);
    teams[team].push(id);
    fieldCount[team]++;
  });

  const matches = FIXTURES.map(([home, away]) => ({
    home: TEAMS[home],
    away: TEAMS[away],
    played: false,
    goals: [],
  }));
  return { date, teams, matches };
}
