/* Pictures that draw the whole canvas themselves, and the designs each one offers. */
import { paintMatchResult } from './night/matchResult.js';
import { paintRankingChart } from './night/rankingChart.js';
import { paintRankingTable } from './night/rankingTable.js';
import { paintNightResults } from './night/results.js';
import { paintNightStandings } from './night/standings.js';
import { paintSummary } from './summaryPicture.js';
import { SUMMARY_DESIGNS } from './summaryStyles.js';
import { paintWeRanking } from './we/ranking.js';
import { paintWeMatchResult, paintWeResults } from './we/results.js';
import { paintWeStandings } from './we/table.js';

/* The first design of each set is the one shown when the picture opens. */
export const POSTERS = {
  summary: {
    night: { label: 'UCL', draw: paintNightResults },
    we: { label: 'WE', draw: paintWeResults },
    classic: { label: 'Original', draw: paintSummary },
    ...SUMMARY_DESIGNS,
  },
  result: {
    night: { label: 'UCL', draw: paintMatchResult },
    we: { label: 'WE', draw: paintWeMatchResult },
  },
  standings: {
    night: { label: 'UCL', draw: paintNightStandings },
    we: { label: 'WE', draw: paintWeStandings },
  },
  ranking: {
    table: { label: 'UCL', draw: paintRankingTable },
    we: { label: 'WE', draw: paintWeRanking },
    chart: { label: 'UCL chart', draw: paintRankingChart },
  },
};
