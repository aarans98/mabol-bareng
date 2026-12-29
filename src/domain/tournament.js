/* Special tournament: any number of custom teams, every team plays every other once.
   Scoring, goals, assists and clean sheets work exactly as on a normal matchday. */
import { guessEmblem } from '../config/emblems.js';
import { CUSTOM_COLORS, MAX_TEAMS, MIN_TEAMS, customTeamId } from './teams.js';

export const DEFAULT_TITLE = 'Kok Serius';

/** Single round robin (circle method), so teams rest as evenly as possible. */
export function roundRobin(teamIds) {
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

/** Spreads the keepers first, then the field players, so squads differ by one at most. */
export function createTournamentDay({
  date,
  title,
  teamNames,
  icons = [],
  playerIds,
  keeperIds,
  randomInt,
}) {
  if (checkTeamNames(teamNames) || playerIds.length < teamNames.length) return null;
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const teamInfo = teamNames.map((name, i) => ({
    id: customTeamId(name),
    name: name.trim(),
    color: CUSTOM_COLORS[i],
    icon: icons[i] || guessEmblem(name, i),
  }));
  const teams = Object.fromEntries(teamInfo.map((team) => [team.id, []]));
  const drawOrder = shuffle(teamInfo.map((team) => team.id));
  const keepers = shuffle(playerIds.filter((id) => keeperIds.includes(id)));
  const others = shuffle(playerIds.filter((id) => !keeperIds.includes(id)));
  for (const id of [...keepers, ...others]) {
    const [smallest] = [...drawOrder].sort((a, b) => teams[a].length - teams[b].length);
    teams[smallest].push(id);
  }
  return {
    date,
    title: title.trim() || DEFAULT_TITLE,
    teamInfo,
    teams,
    matches: roundRobin(teamInfo.map((team) => team.id)),
  };
}
