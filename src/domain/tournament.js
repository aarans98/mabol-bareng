/* Special tournament: any number of custom teams, every team plays every other once.
   Scoring, goals, assists and clean sheets work exactly as on a normal matchday. */
import { guessEmblem } from '../config/emblems.js';
import { shuffle } from './shuffle.js';
import { CUSTOM_COLORS, MAX_TEAMS, MIN_TEAMS, customTeamId } from './teams.js';

export const DEFAULT_TITLE = 'Kok Serius';

/** Single round robin (circle method), so teams rest as evenly as possible. */
function roundRobin(teamIds) {
  const ring = teamIds.length % 2 ? [...teamIds, null] : [...teamIds];
  const matches = [];
  for (let round = 0; round < ring.length - 1; round++) {
    for (let i = 0; i < ring.length / 2; i++) {
      const home = ring[i];
      const away = ring[ring.length - 1 - i];
      if (home && away) matches.push({ home, away, played: false, goals: [] });
    }
    ring.splice(1, 0, ring.pop());
  }
  return matches;
}

/** Returns a message when the team names cannot be used, otherwise ''. */
export function checkTeamNames(names) {
  const ids = names.map(customTeamId);
  if (names.length < MIN_TEAMS || names.length > MAX_TEAMS) {
    return `Use ${MIN_TEAMS} to ${MAX_TEAMS} teams`;
  }
  if (ids.some((id) => id === 'c-')) return 'Give every team a name';
  if (new Set(ids).size !== ids.length) return 'Each team needs a different name';
  return '';
}

const describeTeams = (teamNames, icons) =>
  teamNames.map((name, i) => ({
    id: customTeamId(name),
    name: name.trim(),
    color: CUSTOM_COLORS[i],
    icon: icons[i] || guessEmblem(name, i),
  }));

/** Spreads the keepers first, then the field players, so squads differ by one at most. */
function drawSquads(teamIds, playerIds, keeperIds, randomInt) {
  const squads = Object.fromEntries(teamIds.map((id) => [id, []]));
  const drawOrder = shuffle([...teamIds], randomInt);
  const keepers = shuffle(
    playerIds.filter((id) => keeperIds.includes(id)),
    randomInt,
  );
  const others = shuffle(
    playerIds.filter((id) => !keeperIds.includes(id)),
    randomInt,
  );
  for (const id of [...keepers, ...others]) {
    const [smallest] = [...drawOrder].sort((a, b) => squads[a].length - squads[b].length);
    squads[smallest].push(id);
  }
  return squads;
}

/** A whole tournament day, or null when the teams or players cannot make one. */
export function createTournamentDay(options) {
  const { date, title, teamNames, icons = [], playerIds, keeperIds, randomInt } = options;
  if (checkTeamNames(teamNames) || playerIds.length < teamNames.length) return null;
  const teamInfo = describeTeams(teamNames, icons);
  const teamIds = teamInfo.map((team) => team.id);
  return {
    date,
    title: title.trim() || DEFAULT_TITLE,
    teamInfo,
    teams: drawSquads(teamIds, playerIds, keeperIds, randomInt),
    matches: roundRobin(teamIds),
  };
}
