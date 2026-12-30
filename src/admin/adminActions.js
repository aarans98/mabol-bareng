/* What each admin button does. An action returns true when the league data changed.
   Add a new action to the matching file in ./actions, or add a new file here. */
import { accountActions } from './actions/accountActions.js';
import { cashActions } from './actions/cashActions.js';
import { matchActions } from './actions/matchActions.js';
import { matchdayActions } from './actions/matchdayActions.js';
import { playerActions } from './actions/playerActions.js';
import { squadActions } from './actions/squadActions.js';
import { tournamentActions } from './actions/tournamentActions.js';

export const adminActions = {
  ...matchdayActions,
  ...tournamentActions,
  ...squadActions,
  ...matchActions,
  ...playerActions,
  ...accountActions,
  ...cashActions,
};
