import { findPlayer } from '../domain/league.js';
import { state } from '../state/store.js';

/** A button handled by adminActions[action](value). */
export const adminButton = (action, value, label, isOn = false, className = 'chip') =>
  `<button class="${className} ${isOn ? 'on' : ''}" data-admin="${action}" data-value="${value}">${label}</button>`;

export const keeperMark = (id) => (findPlayer(state.league, id)?.gk ? ' 🧤' : '');
