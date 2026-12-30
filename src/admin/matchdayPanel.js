/* The matchday tab of the admin: draw a day, then run its matches. */
import { state } from '../state/store.js';
import { crest, matchdaySelect, selectedMatchday } from '../ui/components.js';
import { adminButton } from './components.js';
import { matchEditor, motmPicker, scoreLine } from './matchEditor.js';
import { newMatchdayForm } from './newMatchdayForm.js';
import { squadsCard } from './squadsCard.js';

/** One tab per match, showing its score. */
function fixtureTabs(matches, chosen) {
  const tabs = matches.map((match, i) =>
    adminButton(
      'selectMatch',
      i,
      `<small>Match ${i + 1}${match.played ? ' ✓' : ''}</small><span>${crest(match.home)} <b>${match.played ? scoreLine(match) : 'vs'}</b> ${crest(match.away)}</span>`,
      i === chosen,
      'fx',
    ),
  );
  return `<div class="fixtures">${tabs.join('')}</div>`;
}

export function matchdayPanel() {
  const matchday = selectedMatchday();
  const form = newMatchdayForm(matchday);
  if (!matchday) return form;

  const picker = `<div class="card pad">${matchdaySelect()}</div>`;
  if (!matchday.matches.length) {
    return `${form}${picker}<section class="card pad"><p>Scheduled, no teams yet. Choose the same date above and shuffle.</p><button class="btn danger" data-admin="unschedule">Remove this date</button></section>`;
  }
  const matchIndex = Math.min(state.view.adminMatchIndex || 0, matchday.matches.length - 1);
  return `${form}${picker}${fixtureTabs(matchday.matches, matchIndex)}
  ${matchEditor(matchday, matchday.matches[matchIndex])}
  ${motmPicker(matchday)}
  <button class="btn danger wide" data-admin="deleteMatchday" style="margin-bottom:16px">Delete this whole matchday</button>
  ${squadsCard(matchday)}`;
}
