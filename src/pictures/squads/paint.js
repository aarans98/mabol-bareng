/* Squads before a match day: every team in a grid, or one team on its own.
   A look supplies the theme: where the content goes and how a team's card is drawn.
   info: { title, week, teams: [{ team, name, players: [{ name, isKeeper }] }] } */
import { drawCrest } from '../assets.js';
import { WIDTH, drawText } from '../canvas.js';

const MARGIN = 60;
const GAP = 20;
const HEAD = 96;

/** Where each team's card goes: one across for a single team, otherwise two. */
function grid(count, top, bottom) {
  const columns = count > 1 ? 2 : 1;
  const rows = Math.ceil(count / columns);
  const width = (WIDTH - 2 * MARGIN - (columns - 1) * GAP) / columns;
  const height = (bottom - top - (rows - 1) * GAP) / rows;
  return Array.from({ length: count }, (_, i) => ({
    x: MARGIN + (i % columns) * (width + GAP),
    y: top + Math.floor(i / columns) * (height + GAP),
    width,
    height,
  }));
}

/* below this much room per name, the list splits into two columns */
const ROOMY = 34;

/** Names down the middle of the card, or two columns when the card is short. */
function playerList(ctx, players, box, style) {
  const room = box.height - HEAD - 16;
  const columns = players.length * ROOMY > room ? 2 : 1;
  const rows = Math.max(1, Math.ceil(players.length / columns));
  const step = Math.min(96, room / rows);
  const size = Math.min(60, step * 0.8);
  const column = box.width / columns;
  const first = box.y + HEAD + (room - step * rows) / 2 + step / 2 + size * 0.35;
  players.forEach(({ name, isKeeper }, i) => {
    const label = isKeeper ? `${name} (GK)` : name;
    const x = box.x + column * (Math.floor(i / rows) + 0.5);
    const options = { ...style, maxWidth: column - 24 };
    drawText(ctx, label.toUpperCase(), x, first + (i % rows) * step, size, options);
  });
}

function teamCard(ctx, look, squad, box) {
  const { heading, names } = look.card(ctx, box);
  drawCrest(ctx, squad.team, box.x + 60, box.y + 48, 72);
  const title = { ...heading, align: 'left', maxWidth: box.width - 130 };
  drawText(ctx, squad.name.toUpperCase(), box.x + 112, box.y + 64, 46, title);
  (look.players || playerList)(ctx, squad.players, box, names);
}

export function paintSquads(look, ctx, width, height, info, isFrameOnly, safeTop, safeBottom) {
  const { top, bottom } = look.page(ctx, { height, info, isFrameOnly, safeTop, safeBottom });
  grid(info.teams.length, top, bottom).forEach((box, i) => teamCard(ctx, look, info.teams[i], box));
}
