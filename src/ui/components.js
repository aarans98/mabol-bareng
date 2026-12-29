/* Small pieces of HTML used by more than one screen. */
import { crestPath } from '../config/teams.js';
import { describeTeam } from '../domain/teams.js';
import { findPlayer, playerName } from '../domain/league.js';
import { escapeHtml, formatDate } from '../shared/format.js';
import { state } from '../state/store.js';
import { shieldSvg } from './crestArt.js';

export const teamInfo = (id) => describeTeam(state.league, id);
/* custom names are typed by the admin, so they are always escaped before going into HTML */
export const teamName = (id) => escapeHtml(teamInfo(id).name);
export const teamTitle = (id) => escapeHtml(teamInfo(id).title);

/** The club crest, or an animal shield for custom teams. */
export function crest(id) {
  const team = teamInfo(id);
  return team.isCustom ? shieldSvg(team) : `<img class="crest" src="${crestPath(id)}" alt="">`;
}

export const teamBadge = (id) => `<span class="team">${crest(id)}${teamName(id)}</span>`;

export const escapedPlayerName = (id) => escapeHtml(playerName(state.league, id));

/** A tappable name, or plain text for guests and own goals. */
export function playerLink(id) {
  const player = findPlayer(state.league, id);
  return player
    ? `<button class="name" data-player="${player.id}">${escapeHtml(player.name)}</button>`
    : escapedPlayerName(id);
}

/** Photo if the admin set a safe path, otherwise initials. */
export const avatar = (player) =>
  /^photos\/[\w-]+\.(jpe?g|png|webp)$/i.test(player.photo || '')
    ? `<img class="avatar" src="${player.photo}" alt="">`
    : `<span class="avatar">${escapeHtml(player.name.slice(0, 2).toUpperCase())}</span>`;

export const chip = (setting, value, label, isOn) =>
  `<button class="chip ${isOn ? 'on' : ''}" data-set="${setting}" data-value="${value}">${label}</button>`;

export const chevron = '<span class="go" aria-hidden="true">›</span>';

const cameraIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

export const shareButton = (pictureKind, label, subject = '') =>
  `<button class="share-btn" data-action="open-studio" data-kind="${pictureKind}" data-subject="${subject}">${cameraIcon}<span>${label}</span></button>`;

export const matchdaySelect = () =>
  `<select id="day" class="grow" aria-label="Matchday">${state.league.days
    .map(
      (matchday, i) =>
        `<option value="${i}" ${i === state.view.dayIndex ? 'selected' : ''}>${formatDate(matchday.date)}</option>`,
    )
    .join('')}</select>`;

export const emptyLeague = () =>
  '<section class="card pad"><p>No matchday yet. The admin adds players and the first matchday.</p><button class="btn pri" data-action="demo">Preview with demo data</button></section>';

export const selectedMatchday = () => state.league.days[state.view.dayIndex];
