import { buildStandings, goalDifference, playsIn, resultFor } from '../domain/standings.js';
import { formatDate } from '../shared/format.js';
import { chevron, teamBadge } from '../ui/components.js';

const COLUMNS = {
  P: (row) => row.played,
  W: (row) => row.won,
  D: (row) => row.drawn,
  L: (row) => row.lost,
  GF: (row) => row.goalsFor,
  GA: (row) => row.goalsAgainst,
  GD: (row) => (row.goalsFor > row.goalsAgainst ? '+' : '') + goalDifference(row),
  Pts: (row) => row.points,
};
const SHORT_COLUMNS = ['P', 'GF', 'GA', 'GD', 'Pts'];

const formGuide = (matches, team) =>
  `<span class="form">${matches
    .filter((match) => match.played && playsIn(match, team))
    .map((match) => {
      const result = resultFor(match, team);
      return `<i class="${result}">${result}</i>`;
    })
    .join('')}</span>`;

/**
 * @param matchday a matchday, or a month summary
 * @param isFull show every column
 * @param title replaces the date in the heading (used for a month, which has no form guide)
 */
export function standingsCard(matchday, isFull, title) {
  const columns = isFull ? Object.keys(COLUMNS) : SHORT_COLUMNS;
  const showForm = isFull && !title;
  const rows = buildStandings(matchday.matches).map((row, i) => {
    const cells = columns.map(
      (column) => `<td class="${column === 'Pts' ? 'pts' : ''}">${COLUMNS[column](row)}</td>`,
    );
    const form = showForm
      ? `<td class="form-cell">${formGuide(matchday.matches, row.team)}</td>`
      : '';
    return `<tr class="tap ${i ? '' : 'top'}" data-team="${row.team}"><td>${i + 1}</td><td class="l"><button class="team-button" data-team="${row.team}">${teamBadge(row.team)}${chevron}</button></td>${cells.join('')}${form}</tr>`;
  });
  const headings = columns.map((column) => `<th>${column}</th>`).join('');

  return `<section class="card"><h2>Table <small>${title || formatDate(matchday.date)}</small></h2><div class="scroll"><table class="${rows.length > 4 ? 'many-teams' : ''}"><tr><th>#</th><th class="l">Team</th>${headings}${showForm ? '<th class="form-cell">Form</th>' : ''}</tr>${rows.join('')}</table></div></section>`;
}
