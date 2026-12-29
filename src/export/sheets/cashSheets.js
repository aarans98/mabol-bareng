/* The cash book: every entry, newest first, and the monthly summary. */
import { monthlySummary, newestFirst } from '../../domain/cash.js';
import { formatMonthYear } from '../../shared/format.js';

/** @param entries the unlocked cash book, or null to leave these tabs out */
export function cashSheets(entries) {
  if (!entries) return [];
  const ledger = newestFirst(entries).map((entry) => [
    entry.date,
    entry.type === 'in' ? entry.amount : '',
    entry.type === 'out' ? entry.amount : '',
    entry.note,
    entry.by,
    entry.voided ? `${entry.voided.by}: ${entry.voided.reason}` : '',
  ]);
  const months = monthlySummary(entries).map((row) => [
    formatMonthYear(`${row.month}-15`),
    row.moneyIn,
    row.moneyOut,
    row.balance,
  ]);
  return [
    {
      name: 'Cash flow',
      head: ['Date', 'Cash in (Rp)', 'Cash out (Rp)', 'For', 'Recorded by', 'Voided'],
      rows: ledger,
    },
    {
      name: 'Cash by month',
      head: ['Month', 'Cash in (Rp)', 'Cash out (Rp)', 'Balance (Rp)'],
      rows: months,
    },
  ];
}
