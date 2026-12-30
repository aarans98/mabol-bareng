/* Pictures that draw the whole canvas themselves, and the designs each one offers. */
import { paintMatchResult } from './night/matchResult.js';
import { paintRankingChart } from './night/rankingChart.js';
import { paintRankingTable } from './night/rankingTable.js';
import { paintNightResults } from './night/results.js';
import { paintNightStandings } from './night/standings.js';
import { nightLook, weLook } from './squads/looks.js';
import { paintSquads } from './squads/paint.js';
import { paintSummary } from './summaryPicture.js';
import { paintScoreboard } from './summaryStyles.js';
import {
  THEMED_RANKING,
  THEMED_RESULT,
  THEMED_RESULTS,
  THEMED_SQUADS,
  THEMED_STANDINGS,
  inOrder,
} from './themes/index.js';
import { paintWeRanking } from './we/ranking.js';
import { paintWeMatchResult, paintWeResults } from './we/results.js';
import { paintWeStandings } from './we/table.js';

/* Every picture offers the same themes in the same order.
   The season ranking has one extra layout, listed after the themes. */
const designs = (night, we, themed) =>
  inOrder({ label: 'UCL', draw: night }, { label: 'WE', draw: we }, themed);

export const POSTERS = {
  summary: {
    ...designs(paintNightResults, paintWeResults, THEMED_RESULTS),
    /* for a whole matchday these two keep their own full-time poster layouts */
    royal: { label: 'Royal', draw: paintSummary },
    daylight: { label: 'Daylight', draw: paintScoreboard },
  },
  squads: designs(
    (...args) => paintSquads(nightLook, ...args),
    (...args) => paintSquads(weLook, ...args),
    THEMED_SQUADS,
  ),
  result: designs(paintMatchResult, paintWeMatchResult, THEMED_RESULT),
  standings: designs(paintNightStandings, paintWeStandings, THEMED_STANDINGS),
  ranking: {
    ...designs(paintRankingTable, paintWeRanking, THEMED_RANKING),
    chart: { label: 'UCL chart', draw: paintRankingChart },
  },
};

/* the schedule is the summary's layouts with VS in place of the scores */
POSTERS.schedule = POSTERS.summary;
