/* The tabs of the admin's Excel report. Add a new tab in ./sheets and list it here. */
import { cashSheets } from './sheets/cashSheets.js';
import { matchSheets } from './sheets/matchSheets.js';
import { playerSheets } from './sheets/playerSheets.js';
import { tableSheets } from './sheets/tableSheets.js';

export function buildWorkbook(league, cash = []) {
  return [
    ...playerSheets(league),
    ...tableSheets(league),
    ...matchSheets(league),
    ...cashSheets(cash),
  ];
}
