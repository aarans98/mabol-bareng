/* The one place that holds app state: league data and what is on screen. */
import { isValidLeague } from '../domain/validation.js';
import { showToast } from '../ui/toast.js';

export const STORAGE_KEY = 'liga-sehat-v6';

const initialView = () => ({ screen: 'matches', dayIndex: -1, statsSeason: '', expandedLists: {} });

export const state = { league: null, view: initialView() };

export function resetView(overrides = {}) {
  state.view = { ...initialView(), ...overrides };
}

/** localStorage can be blocked or full, so every access is guarded. */
export const storage = {
  get(key) {
    try {
      return localStorage.getItem(key) || '';
    } catch {
      return '';
    }
  },
  set(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};

/** Keeps unpublished edits on this device. */
export function saveDraft() {
  if (state.view.isDemo) return;
  state.view.hasUnpublishedChanges = true;
  if (!storage.set(STORAGE_KEY, JSON.stringify(state.league))) {
    showToast('Could not save on this device. Copy a backup.');
  }
}

/** A league with nothing in it yet: the starting point until the admin adds players. */
const emptyData = () => ({ version: 1, players: [], days: [] });

/** Unpublished edits first, then the published file, otherwise an empty league. */
export async function loadLeague() {
  try {
    const draft = JSON.parse(storage.get(STORAGE_KEY));
    if (isValidLeague(draft)) {
      state.view.hasUnpublishedChanges = true;
      return draft;
    }
  } catch {
    /* no usable draft */
  }
  try {
    const response = await fetch('data.json', { cache: 'no-store' });
    if (response.ok) {
      const published = await response.json();
      if (isValidLeague(published)) return published;
    }
  } catch {
    /* offline or no file yet */
  }
  return emptyData();
}
