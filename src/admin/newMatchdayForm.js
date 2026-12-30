/* The form that draws a new matchday: the mode, the date and who is playing. */
import { EMBLEMS, guessEmblem } from '../config/emblems.js';
import { CUSTOM_COLORS, MAX_TEAMS, MIN_TEAMS } from '../domain/teams.js';
import { DEFAULT_TITLE } from '../domain/tournament.js';
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import { shieldSvg } from '../ui/crestArt.js';
import { adminButton } from './components.js';

/** One labelled, alphabetical group of players to tick in or out. */
function playerGroup(title, players, selected) {
  if (!players.length) return '';
  const sorted = [...players].sort((a, b) => a.name.localeCompare(b.name));
  const playing = sorted.filter((player) => selected.includes(player.id)).length;
  const chips = sorted.map((player) =>
    adminButton('togglePresent', player.id, escapeHtml(player.name), selected.includes(player.id)),
  );
  return `<div class="player-group"><h4>${title} <small>${playing} of ${sorted.length} playing</small></h4><div class="people">${chips.join('')}</div></div>`;
}

/** Hides chips that do not match the search, without redrawing, so typing keeps its focus. */
export function filterPlayerChips() {
  const query = (state.view.playerSearch || '').trim().toLowerCase();
  const groups = document.querySelectorAll('.player-group');
  let matches = 0;
  for (const group of groups) {
    let visible = 0;
    for (const chip of group.querySelectorAll('.chip')) {
      chip.hidden = !chip.textContent.toLowerCase().includes(query);
      if (!chip.hidden) visible++;
    }
    group.hidden = !visible;
    matches += visible;
  }
  const empty = document.getElementById('no-player-match');
  if (empty) empty.hidden = !groups.length || matches > 0;
}

export const defaultTeamNames = () => Array.from({ length: 6 }, (_, i) => `Team ${i + 1}`);

function iconSelect(name, i) {
  const chosen = state.view.tournamentIcons?.[i] || guessEmblem(name, i);
  const options = EMBLEMS.map(
    ({ key, label }) =>
      `<option value="${key}" ${key === chosen ? 'selected' : ''}>${label}</option>`,
  );
  return `<select class="team-icon" data-index="${i}" aria-label="Icon of team ${i + 1}">${options.join('')}</select>`;
}

function teamRow(name, i, canRemove) {
  const emblem = state.view.tournamentIcons?.[i] || guessEmblem(name, i);
  const remove = canRemove ? adminButton('removeTeam', i, 'Remove', false, 'btn danger') : '';
  return `<div class="team-row">${shieldSvg({ accent: CUSTOM_COLORS[i], emblem })}<input class="team-name grow" data-index="${i}" value="${escapeHtml(name)}" maxlength="24" aria-label="Name of team ${i + 1}">${iconSelect(name, i)}${remove}</div>`;
}

/** Name of the event and of each custom team. */
function tournamentFields() {
  const names = state.view.tournamentNames || defaultTeamNames();
  const rows = names.map((name, i) => teamRow(name, i, names.length > MIN_TEAMS));
  const add =
    names.length < MAX_TEAMS
      ? `<p>${adminButton('addTeam', '', '+ Add team', false, 'btn wide')}</p>`
      : '';
  return `<p><label for="tournament-title">Tournament name</label><input id="tournament-title" value="${escapeHtml(state.view.tournamentTitle ?? DEFAULT_TITLE)}" maxlength="40" style="width:100%"></p>
    <label>Teams</label>${rows.join('')}${add}`;
}

function playerPicker(selected) {
  const { players } = state.league;
  if (!players.length) return '<small>Add players first.</small>';
  const keepers = players.filter((player) => player.gk);
  const fieldPlayers = players.filter((player) => !player.gk);
  return `<input type="search" id="player-search" class="search" placeholder="Search a player" aria-label="Search a player" autocomplete="off" value="${escapeHtml(state.view.playerSearch || '')}">
    <p class="row">${adminButton('selectAllPlayers', '', 'Select all', false, 'btn grow')}${adminButton('clearPlayers', '', 'Clear', false, 'btn grow')}</p>
    ${playerGroup('🧤 Keepers', keepers, selected)}${playerGroup('Field players', fieldPlayers, selected)}
    <p id="no-player-match" class="mut" hidden>No player with that name.</p>`;
}

/** How this kind of day draws its teams, shown under the count of players. */
function drawRule(isSpecial) {
  return isSpecial
    ? 'are shared out evenly, keepers first. Every team plays every other team once.'
    : 'each matchday needs 4 keepers and 28 field players. If someone cannot come, still select them: a guest fills their spot.';
}

function drawButtons(isSpecial) {
  if (!isSpecial) {
    return '<button class="btn pri grow" data-admin="shuffle">Shuffle into 4 teams</button><button class="btn grow" data-admin="schedule">Save date only</button>';
  }
  const teamCount = (state.view.tournamentNames || defaultTeamNames()).length;
  return `<button class="btn pri grow" data-admin="createTournament">Shuffle into ${teamCount} teams</button>`;
}

function modeChips(isSpecial) {
  return [
    ['regular', '4 colour teams'],
    ['tournament', 'Special tournament'],
  ]
    .map(([mode, label]) =>
      adminButton('setMode', mode, label, (mode === 'tournament') === isSpecial),
    )
    .join('');
}

export function newMatchdayForm(matchday) {
  const { view } = state;
  const isSpecial = view.newMatchdayMode === 'tournament';
  const selected = view.presentPlayerIds || [];
  const present = state.league.players.filter((player) => selected.includes(player.id));
  const keeperCount = present.filter((player) => player.gk).length;

  return `<details class="card" ${!matchday || view.isNewMatchdayOpen ? 'open' : ''}><summary class="head">+ New matchday</summary><div class="pad">
    <div class="chips">${modeChips(isSpecial)}</div>
    ${isSpecial ? tournamentFields() : ''}
    <p><label for="date">Date</label><input type="date" id="date" class="date-field" value="${escapeHtml(view.newMatchdayDate || '')}"></p>
    <p><b>${present.length} selected, ${keeperCount} keepers</b> <small>${drawRule(isSpecial)}</small></p>
    ${playerPicker(selected)}
    <p class="row">${drawButtons(isSpecial)}</p></div></details>`;
}
