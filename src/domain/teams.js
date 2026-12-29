/* Who a team id stands for: one of the four colour teams, or a custom tournament team. */
import { guessEmblem } from '../config/emblems.js';
import { TEAMS, TEAM_ACCENT, TEAM_INK } from '../config/teams.js';
import { capitalize } from '../shared/format.js';

/** Colours given to custom teams, in order. */
export const CUSTOM_COLORS = [
  '#c8102e',
  '#1d63d8',
  '#e07800',
  '#12935a',
  '#7b3fb3',
  '#0e9aa7',
  '#d6336c',
  '#5c6b8a',
  '#7a5230',
  '#8a7000',
];
export const MIN_TEAMS = 2;
export const MAX_TEAMS = CUSTOM_COLORS.length;

export const isStandardTeam = (id) => TEAMS.includes(id);

/** Built from the name, so the same team adds up across tournament days. */
export const customTeamId = (name) =>
  `c-${name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

/** Dark text on light colours, white text on dark ones. */
function inkFor(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#111' : '#fff';
}

/**
 * @returns { name, title, accent, ink, isCustom }, plus emblem for custom teams.
 * title is how the team is addressed: "Team Merah", or just the custom name.
 */
export function describeTeam(league, id) {
  if (isStandardTeam(id)) {
    const name = capitalize(id);
    return {
      name,
      title: `Team ${name}`,
      accent: TEAM_ACCENT[id],
      ink: TEAM_INK[id],
      isCustom: false,
    };
  }
  const found = [...league.days]
    .reverse()
    .flatMap((matchday) => matchday.teamInfo || [])
    .find((team) => team.id === id);
  const name = found?.name || id;
  const accent = found?.color || CUSTOM_COLORS[0];
  /* days saved before emblems existed have no icon, so it is guessed from the name */
  const emblem = found?.icon || guessEmblem(name);
  return { name, title: name, accent, ink: inkFor(accent), emblem, isCustom: true };
}
