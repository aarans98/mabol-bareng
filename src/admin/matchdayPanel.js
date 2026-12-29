/* Create a matchday, enter goals and swap squad members. */
import { EMBLEMS, guessEmblem } from '../config/emblems.js';
import { CUSTOM_COLORS, MAX_TEAMS, MIN_TEAMS } from '../domain/teams.js';
import { DEFAULT_TITLE } from '../domain/tournament.js';
import { findPlayer, hasResults, isTournament } from '../domain/league.js';
import { motmOf } from '../domain/motm.js';
import { countGoals } from '../domain/standings.js';
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import {
  crest,
  escapedPlayerName,
  matchdaySelect,
  selectedMatchday,
  teamBadge,
  teamName,
} from '../ui/components.js';
import { shieldSvg } from '../ui/crestArt.js';
import { adminButton, keeperMark } from './components.js';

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

/** Name of the event and of each custom team. */
function tournamentFields() {
  const names = state.view.tournamentNames || defaultTeamNames();
  const icons = state.view.tournamentIcons || [];
  const iconSelect = (name, i) => {
    const chosen = icons[i] || guessEmblem(name, i);
    const options = EMBLEMS.map(
      ({ key, label }) =>
        `<option value="${key}" ${key === chosen ? 'selected' : ''}>${label}</option>`,
    );
    return `<select class="team-icon" data-index="${i}" aria-label="Icon of team ${i + 1}">${options.join('')}</select>`;
  };
  const rows = names.map(
    (name, i) =>
      `<div class="team-row">${shieldSvg({ accent: CUSTOM_COLORS[i], emblem: icons[i] || guessEmblem(name, i) })}<input class="team-name grow" data-index="${i}" value="${escapeHtml(name)}" maxlength="24" aria-label="Name of team ${i + 1}">${iconSelect(name, i)}${names.length > MIN_TEAMS ? adminButton('removeTeam', i, 'Remove', false, 'btn danger') : ''}</div>`,
  );
  const add =
    names.length < MAX_TEAMS
      ? `<p>${adminButton('addTeam', '', '+ Add team', false, 'btn wide')}</p>`
      : '';
  return `<p><label for="tournament-title">Tournament name</label><input id="tournament-title" value="${escapeHtml(state.view.tournamentTitle ?? DEFAULT_TITLE)}" maxlength="40" style="width:100%"></p>
    <label>Teams</label>${rows.join('')}${add}`;
}

function newMatchdayForm(matchday) {
  const { league, view } = state;
  const isSpecial = view.newMatchdayMode === 'tournament';
  const selected = view.presentPlayerIds || [];
  const present = league.players.filter((player) => selected.includes(player.id));
  const keepers = league.players.filter((player) => player.gk);
  const fieldPlayers = league.players.filter((player) => !player.gk);
  const keeperCount = present.filter((player) => player.gk).length;
  const picker = league.players.length
    ? `<input type="search" id="player-search" class="search" placeholder="Search a player" aria-label="Search a player" autocomplete="off" value="${escapeHtml(view.playerSearch || '')}">
    <p class="row">${adminButton('selectAllPlayers', '', 'Select all', false, 'btn grow')}${adminButton('clearPlayers', '', 'Clear', false, 'btn grow')}</p>
    ${playerGroup('🧤 Keepers', keepers, selected)}${playerGroup('Field players', fieldPlayers, selected)}
    <p id="no-player-match" class="mut" hidden>No player with that name.</p>`
    : '<small>Add players first.</small>';
  const teamCount = (view.tournamentNames || defaultTeamNames()).length;
  const rule = isSpecial
    ? 'are shared out evenly, keepers first. Every team plays every other team once.'
    : 'each matchday needs 4 keepers and 28 field players. If someone cannot come, still select them: a guest fills their spot.';
  const buttons = isSpecial
    ? `<button class="btn pri grow" data-admin="createTournament">Shuffle into ${teamCount} teams</button>`
    : '<button class="btn pri grow" data-admin="shuffle">Shuffle into 4 teams</button><button class="btn grow" data-admin="schedule">Save date only</button>';
  const modes = [
    ['regular', '4 colour teams'],
    ['tournament', 'Special tournament'],
  ].map(([mode, label]) =>
    adminButton('setMode', mode, label, (mode === 'tournament') === isSpecial),
  );

  return `<details class="card" ${!matchday || view.isNewMatchdayOpen ? 'open' : ''}><summary class="head">+ New matchday</summary><div class="pad">
    <div class="chips">${modes.join('')}</div>
    ${isSpecial ? tournamentFields() : ''}
    <p><label for="date">Date</label><input type="date" id="date" class="date-field" value="${escapeHtml(view.newMatchdayDate || '')}"></p>
    <p><b>${present.length} selected, ${keeperCount} keepers</b> <small>${rule}</small></p>
    ${picker}
    <p class="row">${buttons}</p></div></details>`;
}

/** Two steps: who scored, then who assisted. */
function goalPicker(matchday) {
  const { team, scorer } = state.view.goalEntry;
  const squad = matchday.teams[team];
  const option = (action, id) => adminButton(action, id, escapedPlayerName(id));

  if (scorer === undefined) {
    return `<div class="pick"><b>Who scored for ${teamName(team)}?</b><div class="people">${squad.map((id) => option('chooseScorer', id)).join('')}${adminButton('chooseScorer', 'guest', 'Guest')}${adminButton('chooseScorer', '', 'Own goal')}${adminButton('cancelGoal', '', 'Cancel')}</div></div>`;
  }
  const teammates = squad.filter((id) => id !== scorer);
  return `<div class="pick"><b>Assist for ${escapedPlayerName(scorer)}?</b><div class="people">${adminButton('chooseAssist', '', 'No assist')}${teammates.map((id) => option('chooseAssist', id)).join('')}${adminButton('chooseAssist', 'guest', 'Guest')}${adminButton('cancelGoal', '', 'Cancel')}</div></div>`;
}

const scoreLine = (match) => `${countGoals(match, match.home)} - ${countGoals(match, match.away)}`;

function matchEditor(matchday, match) {
  const goals = match.goals.map((goal, i) => {
    const assist = goal.assist
      ? `<br><small>Assist: ${escapedPlayerName(goal.assist)}</small>`
      : '';
    return `<div class="rank">${crest(goal.team)}<span><b>${escapedPlayerName(goal.scorer)}</b>${assist}</span>${adminButton('removeGoal', i, 'Remove', false, 'btn danger small')}</div>`;
  });
  const addGoal = [match.home, match.away].map((team) =>
    adminButton('startGoal', team, `+ Goal ${teamName(team)}`, false, 'btn goalbtn grow'),
  );
  const side = (team) => `<span>${crest(team)}${teamName(team)}</span>`;

  return `<section class="card"><div class="big">${side(match.home)}<div><strong>${scoreLine(match)}</strong><br><small>${match.played ? 'Saved' : 'Not started'}</small></div>${side(match.away)}</div>
  <div class="pad">${state.view.goalEntry ? goalPicker(matchday) : `<div class="row">${addGoal.join('')}</div>`}</div>
  ${goals.join('')}
  <div class="pad"><button class="btn wide ${match.played ? '' : 'pri'}" data-admin="togglePlayed">${match.played ? 'Reopen match' : 'Full time (save this result)'}</button></div></section>`;
}

/** One award for the whole matchday, chosen once there is a saved result. */
function motmPicker(matchday) {
  if (!hasResults(matchday)) return '';
  const groups = Object.keys(matchday.teams).map((team) => {
    const chips = matchday.teams[team].map((id) =>
      adminButton('setMotm', id, escapedPlayerName(id), motmOf(matchday) === id),
    );
    return `<div class="pick"><b>${teamName(team)}</b><div class="people">${chips.join('')}</div></div>`;
  });
  return `<section class="card"><h2>⭐ Player of the match</h2><div class="pad"><p class="mut">One for the whole matchday. Picked from goals and assists when all matches are finished. Tap another name to change it, tap your choice again to go back to automatic.</p>${groups.join('')}</div></section>`;
}

/** Squads can be changed only until the first result is saved. */
function squadsCard(matchday) {
  const isLocked = hasResults(matchday);
  const canMove = isTournament(matchday) && !isLocked && state.view.swapPlayerId;
  const columns = Object.keys(matchday.teams).map((team) => {
    const squad = matchday.teams[team];
    const hasKeeper = squad.some((id) => findPlayer(state.league, id)?.gk);
    const members = squad.map((id) => {
      const label = escapedPlayerName(id) + keeperMark(id);
      return isLocked
        ? `<span class="chip">${label}</span>`
        : adminButton('swapPlayer', id, label, state.view.swapPlayerId === id);
    });
    const size = isTournament(matchday) ? `${squad.length}` : `${squad.length}/8`;
    const move = canMove ? adminButton('moveToTeam', team, 'Move here', false, 'btn small') : '';
    return `<div>${teamBadge(team)}<small>${size} players${hasKeeper ? '' : ', no keeper'}</small>${members.join('')}${move}</div>`;
  });
  return `<section class="card"><h2>Squads <small>${isLocked ? 'locked once a result is saved' : isTournament(matchday) ? 'tap two names to swap, or one name then Move here' : 'tap two names to swap them'}</small></h2><div class="squads">${columns.join('')}</div></section>`;
}

export function matchdayPanel() {
  const matchday = selectedMatchday();
  const form = newMatchdayForm(matchday);
  if (!matchday) return form;

  const picker = `<div class="card pad">${matchdaySelect()}</div>`;
  if (!matchday.matches.length) {
    return `${form}${picker}<section class="card pad"><p>Scheduled, no teams yet. Choose the same date above and shuffle.</p><button class="btn danger" data-admin="unschedule">Remove this date</button></section>`;
  }
  const matchIndex = Math.min(state.view.adminMatchIndex || 0, matchday.matches.length - 1);
  const tabs = matchday.matches.map((match, i) =>
    adminButton(
      'selectMatch',
      i,
      `<small>Match ${i + 1}${match.played ? ' ✓' : ''}</small><span>${crest(match.home)} <b>${match.played ? scoreLine(match) : 'vs'}</b> ${crest(match.away)}</span>`,
      i === matchIndex,
      'fx',
    ),
  );
  return `${form}${picker}<div class="fixtures">${tabs.join('')}</div>
  ${matchEditor(matchday, matchday.matches[matchIndex])}
  ${motmPicker(matchday)}
  <button class="btn danger wide" data-admin="deleteMatchday" style="margin-bottom:16px">Delete this whole matchday</button>
  ${squadsCard(matchday)}`;
}
