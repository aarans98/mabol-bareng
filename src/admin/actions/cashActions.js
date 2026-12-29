/* Cash book: unlock it, add an entry, or void a wrong one. Nothing is edited or deleted. */
import { formatRupiah, parseRupiah } from '../../domain/cash.js';
import { render } from '../../state/renderer.js';
import { state } from '../../state/store.js';
import { confirmAction } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { cashEntries, lock, saveEntries, unlock } from '../cashSession.js';
import { inputValue, refuse } from './shared.js';

const MIN_PASSCODE = 8;

/* kept in the view so a redraw does not empty the form */
function readForm() {
  const form = Object.fromEntries(
    ['type', 'amount', 'note', 'date', 'by'].map((key) => [key, inputValue(`cash-${key}`).trim()]),
  );
  Object.assign(state.view, { cashForm: form, isCashFormOpen: true });
  return form;
}

export const cashActions = {
  async unlockCash() {
    const passcode = inputValue('cash-passcode');
    if (!state.league.cashVault) {
      if (passcode.length < MIN_PASSCODE) return refuse('Use at least 8 characters');
      if (passcode !== inputValue('cash-passcode-again')) return refuse('The two do not match');
    }
    try {
      await unlock(passcode);
    } catch {
      return refuse('Wrong passcode');
    }
    render();
  },
  lockCash() {
    lock();
    Object.assign(state.view, { cashForm: null, isCashFormOpen: false, voidingId: '' });
  },
  async addCash() {
    const { type, amount, note, date, by } = readForm();
    const rupiah = parseRupiah(amount);
    if (!rupiah) return refuse('Type the amount in whole rupiah, for example 50.000');
    if (!note || !date || !by) return refuse('Fill in what it is for, the date and your name');
    const kind = type === 'in' ? 'Cash in' : 'Cash out';
    const message = `${kind} ${formatRupiah(rupiah)} for "${note}". It cannot be edited later.`;
    if (!(await confirmAction(message, 'Add'))) return;
    const entry = { id: `k${Date.now()}`, date, type, amount: rupiah, note, by };
    await saveEntries([...cashEntries(), { ...entry, at: new Date().toISOString() }]);
    Object.assign(state.view, { cashForm: { type, by }, isCashFormOpen: false });
    showToast('Transaction added');
    render();
  },
  startVoid(id) {
    state.view.voidingId = id;
  },
  async voidCash(id) {
    const by = inputValue('void-by').trim();
    const reason = inputValue('void-reason').trim();
    if (!by || !reason) return refuse('Type your name and a reason');
    const message = 'The entry stays in the list, marked as voided.';
    if (!(await confirmAction(message, 'Void it'))) return;
    const voided = { by, reason, at: new Date().toISOString() };
    await saveEntries(
      cashEntries().map((entry) => (entry.id === id ? { ...entry, voided } : entry)),
    );
    state.view.voidingId = '';
    render();
  },
};
