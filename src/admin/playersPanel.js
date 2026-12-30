/* Register players and edit their profiles. */
import { escapeHtml } from '../shared/format.js';
import { state } from '../state/store.js';
import { avatar } from '../ui/components.js';
import { adminButton } from './components.js';

export const PROFILE_FIELDS = [
  ['nickname', 'Nickname'],
  ['position', 'Position'],
  ['number', 'Shirt number'],
  ['photo', 'Photo path (optional)'],
];

function profileForm(player) {
  const inputs = PROFILE_FIELDS.map(
    ([field, label]) =>
      `<p><label for="f-${field}">${label}</label><input id="f-${field}" value="${escapeHtml(player[field] || '')}" style="width:100%"></p>`,
  );
  return `<div class="pad"><p><label for="f-name">Name</label><input id="f-name" value="${escapeHtml(player.name)}" style="width:100%"></p><p><label for="f-gk">Role</label><select id="f-gk" style="width:100%"><option value="">Field player</option><option value="gk" ${player.gk ? 'selected' : ''}>Goalkeeper</option></select></p>${inputs.join('')}<button class="btn pri wide" data-admin="saveProfile">Save profile</button><p><button class="btn danger wide" data-admin="removePlayer">Remove player</button></p></div>`;
}

const isShown = (item, query, role) =>
  item.dataset.name.includes(query) && (role === 'all' || item.dataset.role === role);

/** Hides players whose name or nickname does not match, without redrawing, so typing keeps its focus. */
export function filterRoster() {
  const query = (state.view.rosterSearch || '').trim().toLowerCase();
  const items = document.querySelectorAll('.roster-item');
  const role = state.view.rosterRole || 'all';
  let matches = 0;
  for (const item of items) {
    item.hidden = !isShown(item, query, role);
    if (!item.hidden) matches++;
  }
  const empty = document.getElementById('no-roster-match');
  if (empty) empty.hidden = !items.length || matches > 0;
}

export function playersPanel() {
  const { players } = state.league;
  const role = state.view.rosterRole || 'all';
  const keeperCount = players.filter((player) => player.gk).length;
  const filters = [
    ['all', `All ${players.length}`],
    ['gk', `Goalkeepers ${keeperCount}`],
    ['field', `Field players ${players.length - keeperCount}`],
  ].map(([key, label]) => adminButton('setRosterRole', key, label, key === role));
  const sorted = [...players].sort((a, b) => a.name.localeCompare(b.name));
  const rows = sorted.map((player) => {
    const isEditing = state.view.editingPlayerId === player.id;
    const searchable = escapeHtml(`${player.name} ${player.nickname || ''}`.toLowerCase());
    return `<div class="roster-item" data-name="${searchable}" data-role="${player.gk ? 'gk' : 'field'}"><div class="rank">${avatar(player)}<span><b>${escapeHtml(player.name)}</b><br><small>${player.gk ? 'Goalkeeper' : 'Field player'}</small></span>${adminButton('editPlayer', player.id, isEditing ? 'Close' : 'Edit', false, 'btn small')}</div>${isEditing ? profileForm(player) : ''}</div>`;
  });
  return `<section class="card pad"><label for="pname">Add players</label><div class="row"><input id="pname" class="grow" placeholder="Andi, Budi, Candra"><select id="role" aria-label="Role for these players"><option value="">Field player</option><option value="gk">Goalkeeper</option></select><button class="btn pri" data-admin="addPlayers">Add</button></div></section>
  <section class="card"><h2>Players <small>${players.length}</small></h2><div class="pad"><input type="search" id="roster-search" class="search" placeholder="Search a player" aria-label="Search a player" autocomplete="off" value="${escapeHtml(state.view.rosterSearch || '')}" style="width:100%"><div class="chips">${filters.join('')}</div><p id="no-roster-match" class="mut" hidden>No player with that name.</p></div>${rows.join('') || '<p class="pad mut">No players yet.</p>'}</section>`;
}
