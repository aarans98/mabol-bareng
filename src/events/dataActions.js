/* Buttons that save, copy, load or throw away the league data. */
import { refreshIfSignedIn } from '../admin/github.js';
import { createSampleLeague } from '../domain/sampleData.js';
import { downloadReport } from '../export/downloadReport.js';
import { render } from '../state/renderer.js';
import { STORAGE_KEY, loadLeague, resetView, state, storage } from '../state/store.js';
import { confirmAction } from '../ui/confirm.js';
import { saveFile } from '../ui/saveFile.js';
import { showToast } from '../ui/toast.js';

function showDemo() {
  state.league = createSampleLeague();
  Object.assign(state.view, { isDemo: true, screen: 'matches', dayIndex: -1 });
  render();
}

async function discardChanges() {
  const message = 'Your unpublished changes on this device will be lost.';
  if (!(await confirmAction(message, 'Discard and load latest'))) return;
  storage.set(STORAGE_KEY, '');
  resetView({ screen: 'admin', isAdminPreview: state.view.isAdminPreview });
  state.league = await loadLeague();
  render();
  refreshIfSignedIn();
}

/** Falls back to showing the text when the clipboard is not allowed. */
function copyData() {
  const json = JSON.stringify(state.league);
  navigator.clipboard
    .writeText(json)
    .then(() => showToast('Copied'))
    .catch(() => {
      const output = document.getElementById('out');
      output.hidden = false;
      output.value = json;
      output.select();
    });
}

const downloadData = () =>
  saveFile(new Blob([JSON.stringify(state.league)], { type: 'application/json' }), 'data.json');

export const dataActions = {
  demo: showDemo,
  'discard-changes': discardChanges,
  'copy-data': copyData,
  'download-data': downloadData,
  'download-excel': downloadReport,
};
