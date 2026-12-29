/* Small helpers shared by the admin actions. */
import { state } from '../../state/store.js';
import { showToast } from '../../ui/toast.js';

export const inputValue = (id) => document.getElementById(id).value;
export const sortMatchdays = () => state.league.days.sort((a, b) => a.date.localeCompare(b.date));

/** Shows the reason and returns undefined, so nothing is saved. */
export const refuse = (message) => void showToast(message);
