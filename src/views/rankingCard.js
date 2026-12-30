/* "Top scorers" style list: tied players share a rank. */
import { findPlayer } from '../domain/league.js';
import { METRICS } from '../domain/metrics.js';
import { state } from '../state/store.js';
import { avatar, chevron, playerLink, shareButton } from '../ui/components.js';

function rankRow(row, total, rank) {
  const player = findPlayer(state.league, row.id);
  return `<div class="rank tap ${rank === 1 ? 'first' : ''}" data-player="${player.id}"><em>${rank}</em>${avatar(player)}${playerLink(player.id)}<strong>${total}</strong>${chevron}</div>`;
}

function moreButton(listId, count, isExpanded) {
  const label = isExpanded ? 'Show less' : `Show all ${count}`;
  return `<button class="more" data-action="toggle-list" data-list="${listId}">${label}</button>`;
}

function shareRow(metric) {
  const label = `Make ${METRICS[metric].name.toLowerCase()} picture`;
  return `<div class="share"><div>${shareButton(metric, label)}</div></div>`;
}

/**
 * @param stats rows from buildPlayerStats
 * @param metric which total to rank by, for example 'goals'
 * @param limit rows shown before "Show all"
 */
export function rankingCard({ title, stats, metric, limit, listId = metric, canShare = false }) {
  const ranked = stats
    .filter((row) => row[metric] > 0)
    .sort((a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name));
  const isExpanded = state.view.expandedLists[listId];
  const visible = isExpanded ? ranked : ranked.slice(0, limit);

  const rows = visible.map((row) => {
    const rank = ranked.findIndex((other) => other[metric] === row[metric]) + 1;
    return rankRow(row, row[metric], rank);
  });
  const more = ranked.length > limit ? moreButton(listId, ranked.length, isExpanded) : '';
  const share = canShare && ranked.length ? shareRow(metric) : '';

  return `<section class="card"><h2>${title}</h2>${rows.join('') || '<p class="pad mut">No data yet</p>'}
  ${more}
  ${share}</section>`;
}
