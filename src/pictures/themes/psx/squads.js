/* PSX squad lists: a position chip and a name per line. */
import { CHIP, box, words } from './style.js';

/* below this much room per line, the list splits into two columns */
const ROOMY = 40;

function line(ctx, { name, isKeeper }, { x, y, width, height }) {
  const role = isKeeper ? 'GK' : 'FP';
  const size = Math.min(44, height * 0.66);
  const chip = Math.min(90, width * 0.24);
  const baseline = y + height / 2 + size * 0.36;
  box(ctx, x, y, chip, height - 6, CHIP[role]);
  words(ctx, role, x + chip / 2, baseline - 3, size * 0.8, { maxWidth: chip - 8 });
  box(ctx, x + chip, y, width - chip, height - 6, '#10172a');
  const look = { maxWidth: width - chip - 20 };
  words(ctx, name.toUpperCase(), x + chip + (width - chip) / 2, baseline - 3, size, look);
}

export function psxPlayers(ctx, players, card) {
  const room = card.height - 112;
  const columns = players.length * ROOMY > room ? 2 : 1;
  const rows = Math.max(1, Math.ceil(players.length / columns));
  const height = Math.min(76, room / rows);
  const width = (card.width - 24) / columns;
  players.forEach((player, i) => {
    const x = card.x + 12 + width * Math.floor(i / rows);
    const y = card.y + 100 + (i % rows) * height;
    line(ctx, player, { x, y, width: width - 4, height });
  });
}
