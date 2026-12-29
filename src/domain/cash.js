/* The league's cash book, in whole rupiah. Entries are never edited or deleted, only voided. */

/** Latest date first; on the same day, the one added last comes first. */
export const newestFirst = (entries) =>
  [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

const sum = (entries, type) =>
  entries.filter((e) => !e.voided && e.type === type).reduce((total, e) => total + e.amount, 0);

export const balanceOf = (entries) => sum(entries, 'in') - sum(entries, 'out');

/** One row per month with money in, money out and the balance at the end of it, newest first. */
export function monthlySummary(entries) {
  const months = [...new Set(entries.map((entry) => entry.date.slice(0, 7)))].sort();
  let balance = 0;
  return months
    .map((month) => {
      const inMonth = entries.filter((entry) => entry.date.startsWith(month));
      const moneyIn = sum(inMonth, 'in');
      const moneyOut = sum(inMonth, 'out');
      balance += moneyIn - moneyOut;
      return { month, moneyIn, moneyOut, balance };
    })
    .reverse();
}

/** "50.000" or "Rp 50.000" gives 50000. Anything else, including decimals, gives 0. */
export function parseRupiah(text) {
  const digits = text.replace(/^\s*rp/i, '').replace(/[.\s]/g, '');
  return /^\d{1,12}$/.test(digits) ? Number(digits) : 0;
}

export const formatRupiah = (amount) =>
  `${amount < 0 ? '-' : ''}Rp ${Math.abs(amount).toLocaleString('id-ID')}`;

/** True when every published entry is still there, unchanged apart from being voided. */
export function keepsHistory(published, next) {
  const byId = new Map(next.map((entry) => [entry.id, entry]));
  const core = (entry) => JSON.stringify({ ...entry, voided: undefined });
  return published.every((old) => {
    const entry = byId.get(old.id);
    if (!entry || core(entry) !== core(old)) return false;
    return !old.voided || JSON.stringify(entry.voided) === JSON.stringify(old.voided);
  });
}

export const isValidEntry = (entry) =>
  /^k\d+$/.test(entry.id) &&
  /^\d{4}-\d\d-\d\d$/.test(entry.date) &&
  ['in', 'out'].includes(entry.type) &&
  Number.isInteger(entry.amount) &&
  entry.amount > 0 &&
  typeof entry.note === 'string' &&
  typeof entry.by === 'string';
