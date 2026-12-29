/* Downloads the Excel report with the latest data, cash flow included. */
import { pullLatest, session } from '../admin/github.js';
import { cashEntries, isUnlocked, refreshCash } from '../admin/cashSession.js';
import { render } from '../state/renderer.js';
import { state } from '../state/store.js';
import { saveFile } from '../ui/saveFile.js';
import { showToast } from '../ui/toast.js';
import { buildWorkbook } from './workbook.js';
import { createXlsx } from './xlsx.js';

export async function downloadReport() {
  if (session.token) {
    try {
      await pullLatest();
    } catch {
      showToast('Offline, so this report uses the data on this device');
    }
    await refreshCash();
    render();
  }
  if (state.league.cashVault && !isUnlocked()) {
    return showToast('Unlock the Cash tab first, so the report includes the cash flow');
  }
  const report = buildWorkbook(state.league, isUnlocked() ? cashEntries() : null);
  saveFile(createXlsx(report), `program-sehat-${new Date().toLocaleDateString('en-CA')}.xlsx`);
}
