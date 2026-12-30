/* One match: enter goals, finish it, and pick the player of the match. */
import { hasResults } from '../domain/league.js';
import { motmOf } from '../domain/motm.js';
import { countGoals } from '../domain/standings.js';
import { state } from '../state/store.js';
import { crest, escapedPlayerName, teamName } from '../ui/components.js';
import { adminButton } from './components.js';

/** Two steps: who scored, then who assisted. */
function goalPicker(matchday) {
  const { team, scorer } = state.view.goalEntry;
  const squad = matchday.teams[team];
  const option = (action, id) => adminButton(action, id, escapedPlayerName(id));

  if (scorer === undefined) {
    return `<div class="pick"><b>Who scored for ${teamName(team)}?</b><div class="people">${squad.map((id) => option('chooseScorer', id)).join('')}${adminButton('chooseScorer', 'guest', 'Guest')}${adminButton('chooseScorer', '', 'Own goal')}${adminButton('cancelGoal', '', 'Cancel')}</div></div>`;
  }
  const teammates = squad.filter((id) => id !== scorer);
  return `<div class="pick"><b>Assist for ${escapedPlayerName(scorer)}?</b><div class="people">${adminButton('chooseAssist', '', 'No assist')}${teammates.map((id) => option('chooseAssist', id)).join('')}${adminButton('chooseAssist', 'guest', 'Guest')}${adminButton('cancelGoal', '', 'Cancel')}</div></div>`;
}

export const scoreLine = (match) =>
  `${countGoals(match, match.home)} - ${countGoals(match, match.away)}`;

export function matchEditor(matchday, match) {
  const goals = match.goals.map((goal, i) => {
    const assist = goal.assist
      ? `<br><small>Assist: ${escapedPlayerName(goal.assist)}</small>`
      : '';
    return `<div class="rank">${crest(goal.team)}<span><b>${escapedPlayerName(goal.scorer)}</b>${assist}</span>${adminButton('removeGoal', i, 'Remove', false, 'btn danger small')}</div>`;
  });
  const addGoal = [match.home, match.away].map((team) =>
    adminButton('startGoal', team, `+ Goal ${teamName(team)}`, false, 'btn goalbtn grow'),
  );
  const side = (team) => `<span>${crest(team)}${teamName(team)}</span>`;

  return `<section class="card"><div class="big">${side(match.home)}<div><strong>${scoreLine(match)}</strong><br><small>${match.played ? 'Saved' : 'Not started'}</small></div>${side(match.away)}</div>
  <div class="pad">${state.view.goalEntry ? goalPicker(matchday) : `<div class="row">${addGoal.join('')}</div>`}</div>
  ${goals.join('')}
  <div class="pad"><button class="btn wide ${match.played ? '' : 'pri'}" data-admin="togglePlayed">${match.played ? 'Reopen match' : 'Full time (save this result)'}</button></div></section>`;
}

/** One award for the whole matchday, chosen once there is a saved result. */
export function motmPicker(matchday) {
  if (!hasResults(matchday)) return '';
  const groups = Object.keys(matchday.teams).map((team) => {
    const chips = matchday.teams[team].map((id) =>
      adminButton('setMotm', id, escapedPlayerName(id), motmOf(matchday) === id),
    );
    return `<div class="pick"><b>${teamName(team)}</b><div class="people">${chips.join('')}</div></div>`;
  });
  return `<section class="card"><h2>⭐ Player of the match</h2><div class="pad"><p class="mut">One for the whole matchday. Picked from goals and assists when all matches are finished. Tap another name to change it, tap your choice again to go back to automatic.</p>${groups.join('')}</div></section>`;
}
