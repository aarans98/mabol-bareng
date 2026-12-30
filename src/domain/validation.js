import { isValidEntry } from './cash.js';
import { TEAMS } from '../config/teams.js';

const isValidTeam = (team) =>
  /^c-[a-z0-9-]+$/.test(team.id) &&
  typeof team.name === 'string' &&
  /^#[0-9a-f]{6}$/i.test(team.color) &&
  (team.icon === undefined || /^[a-z]+$/.test(team.icon));

/** A tournament brings its own teams; every other matchday uses the four colours. */
const teamIdsOf = (matchday) =>
  matchday.teamInfo ? matchday.teamInfo.map((team) => team.id) : TEAMS;

const isValidMatch = (match, ids) =>
  ids.includes(match.home) && ids.includes(match.away) && Array.isArray(match.goals);

const isValidMatchday = (matchday) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(matchday.date)) return false;
  if (matchday.teamInfo) {
    if (!Array.isArray(matchday.teamInfo) || !matchday.teamInfo.every(isValidTeam)) return false;
    if (typeof matchday.title !== 'string') return false;
  }
  const ids = teamIdsOf(matchday);
  return (
    ids.every((team) => Array.isArray(matchday.teams?.[team])) &&
    Array.isArray(matchday.matches) &&
    matchday.matches.every((match) => isValidMatch(match, ids))
  );
};

const isValidCash = (cash) =>
  cash === undefined || (Array.isArray(cash) && cash.every(isValidEntry));

const isValidVault = (vault) =>
  vault === undefined || ['salt', 'iv', 'data'].every((key) => typeof vault[key] === 'string');

/** Guards data that comes from storage, the network or an imported file. */
export const isValidLeague = (league) =>
  Boolean(league) &&
  Array.isArray(league.players) &&
  Array.isArray(league.days) &&
  league.players.every((player) => /^\w+$/.test(player.id)) &&
  league.days.every(isValidMatchday) &&
  isValidCash(league.cash) &&
  isValidVault(league.cashVault);
