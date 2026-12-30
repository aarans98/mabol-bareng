/* The admin's Cash tab: unlock, balance, new entry, monthly summary and transactions. */
import { balanceOf, formatRupiah, monthlySummary, newestFirst } from '../domain/cash.js';
import { escapeHtml, formatDate, formatMonthYear } from '../shared/format.js';
import { state } from '../state/store.js';
import { cashEntries, isUnlocked } from './cashSession.js';
import { adminButton } from './components.js';

const today = () => new Date().toLocaleDateString('en-CA');

function lockedCard() {
  const isNew = !state.league.cashVault;
  const repeat = isNew
    ? '<label for="cash-passcode-again">Type it again</label><input type="password" id="cash-passcode-again" autocomplete="new-password">'
    : '';
  const hint = isNew
    ? 'Choose a passcode of at least 8 characters and share it only with admins. If it is lost, the cash records cannot be recovered.'
    : 'Only admins who know the passcode can read the cash records.';
  return `<section class="card pad cash-form"><h3>${isNew ? 'Protect the cash book' : 'Cash book locked'}</h3><p class="mut">${hint}</p>
  <label for="cash-passcode">Cash passcode</label><input type="password" id="cash-passcode" autocomplete="off">${repeat}
  <button class="btn pri wide" data-admin="unlockCash">${isNew ? 'Create passcode' : 'Unlock'}</button></section>`;
}

function entryForm() {
  const form = state.view.cashForm || {};
  const value = (key, fallback = '') => escapeHtml(form[key] ?? fallback);
  const option = (type, label) =>
    `<option value="${type}" ${form.type === type ? 'selected' : ''}>${label}</option>`;
  return `<details class="card cash-form" ${state.view.isCashFormOpen ? 'open' : ''}><summary class="head">+ New transaction</summary><div class="pad">
  <label for="cash-type">Type</label><select id="cash-type">${option('in', 'Cash in')}${option('out', 'Cash out')}</select>
  <label for="cash-amount">Amount (Rp)</label><input id="cash-amount" inputmode="numeric" placeholder="50.000" value="${value('amount')}">
  <label for="cash-note">What is it for?</label><input id="cash-note" maxlength="120" placeholder="Field rental" value="${value('note')}">
  <label for="cash-date">Date</label><input type="date" id="cash-date" class="date-field" value="${value('date', today())}">
  <label for="cash-by">Recorded by</label><input id="cash-by" maxlength="40" placeholder="Your name" value="${value('by')}">
  <button class="btn pri wide" data-admin="addCash">Add transaction</button></div></details>`;
}

function voidControls(entry) {
  if (state.view.voidingId !== entry.id) {
    return adminButton('startVoid', entry.id, 'Void', false, 'btn small');
  }
  return `<div class="void-form"><input id="void-by" placeholder="Your name" maxlength="40"><input id="void-reason" placeholder="Why is it wrong?" maxlength="120">${adminButton('voidCash', entry.id, 'Confirm void', false, 'btn danger small')}${adminButton('startVoid', '', 'Cancel', false, 'btn small')}</div>`;
}

function entryRow(entry) {
  const { voided } = entry;
  const sign = entry.type === 'in' ? '+' : '-';
  const reason = voided
    ? `<br><small>Voided by ${escapeHtml(voided.by)}: ${escapeHtml(voided.reason)}</small>`
    : '';
  return `<div class="cash-row ${voided ? 'voided' : ''}"><div><b>${escapeHtml(entry.note)}</b><br><small>${formatDate(entry.date)} · ${escapeHtml(entry.by)}</small>${reason}</div><strong class="${entry.type}">${sign}${formatRupiah(entry.amount)}</strong>${voided ? '' : voidControls(entry)}</div>`;
}

function summaryTable(entries) {
  const rows = monthlySummary(entries).map(
    (row) =>
      `<tr><td class="l">${formatMonthYear(`${row.month}-15`)}</td><td>${formatRupiah(row.moneyIn)}</td><td>${formatRupiah(row.moneyOut)}</td><td class="pts">${formatRupiah(row.balance)}</td></tr>`,
  );
  return `<section class="card"><h2>Monthly summary</h2><div class="scroll"><table><tr><th class="l">Month</th><th>In</th><th>Out</th><th>Balance</th></tr>${rows.join('')}</table></div></section>`;
}

export function cashPanel() {
  if (!isUnlocked()) return lockedCard();
  const entries = cashEntries();
  const history = entries.length
    ? `${summaryTable(entries)}<section class="card"><h2>Transactions <small>newest first</small></h2>${newestFirst(entries).map(entryRow).join('')}</section>`
    : '<section class="card pad mut">No transactions yet.</section>';
  return `<section class="card pad"><small class="mut">Balance</small><h2 class="balance">${formatRupiah(balanceOf(entries))}</h2></section>
  ${entryForm()}${history}
  <p><button class="btn pri wide" data-action="download-excel">Download Excel report</button></p>
  <button class="btn wide" data-admin="lockCash">Lock cash book</button>`;
}
