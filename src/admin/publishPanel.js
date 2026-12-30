/* Publish, Excel report and backups. */
import { state } from '../state/store.js';
import { session } from './github.js';

function publishCard() {
  const { hasUnpublishedChanges } = state.view;
  const canPublish = session.token && hasUnpublishedChanges && !session.isBusy;
  return `<section class="card pad"><h3>${hasUnpublishedChanges ? 'You have unpublished changes' : 'Members see the latest data'}</h3><p class="mut">${session.token ? 'Publishing updates the site in a minute or two.' : 'Preview mode. Publishing works on your live site after sign in.'}</p>
  <button class="btn pri wide" data-admin="publish" ${canPublish ? '' : 'disabled'}>${session.isBusy ? 'Publishing…' : 'Publish to members'}</button>
  ${hasUnpublishedChanges ? '<p><button class="btn danger wide" data-action="discard-changes">Discard my changes and load the latest</button></p>' : ''}</section>`;
}

const REPORT_CARD = `<section class="card pad"><h3>Excel report</h3><p class="mut">Players all time, by season and by month, match history, matchday, monthly and season tables, every match and goal, and the cash flow.</p><button class="btn pri wide" data-action="download-excel">Download Excel</button></section>`;

const BACKUP_CARD = `<section class="card pad"><h3>Backup</h3><div class="row"><button class="btn" data-action="copy-data">Copy data</button><button class="btn" data-action="download-data">Download data.json</button><label class="btn filebtn">Import file<input type="file" id="file" accept=".json,application/json"></label></div><textarea id="out" hidden rows="5" style="width:100%" aria-label="Backup data"></textarea></section>`;

export function publishPanel() {
  return `${publishCard()}
  ${REPORT_CARD}
  ${BACKUP_CARD}
  <button class="btn wide" data-admin="signOut">${session.token ? 'Sign out' : 'Leave preview'}</button>`;
}
