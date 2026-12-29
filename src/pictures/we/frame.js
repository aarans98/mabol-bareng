/* A player or team frame: the photo stays clear, with WE menu boxes around it. */
import { drawCrest } from '../assets.js';
import { roundRect } from '../canvas.js';
import { paintTeamRows } from './table.js';
import { AREA, LEFT, caption, header, row, sentence, text } from './theme.js';

const LINE = 64;
const LIST = { x: 696, width: 360, tall: 58 };

/** The team chip under the header. */
function teamChip(ctx, info) {
  roundRect(ctx, LEFT, 164, 420, 74, 37, 'rgba(233,234,238,.95)', '#2b2e36', 4);
  drawCrest(ctx, info.team, LEFT + 52, 200, 62);
  text(ctx, info.teamTitle, LEFT + 98, 213, 34, { align: 'left', weight: 700, maxWidth: 300 });
}

/** The champions' names as a squad list down the right. */
function squadList(ctx, squad) {
  const top = 164;
  caption(ctx, LIST.x, top, LIST.width);
  text(ctx, 'Players', LIST.x + LIST.width / 2, top + 41, 30, { color: '#fff', weight: 700 });
  squad.forEach((name, i) => {
    const y = top + 60 + i * LIST.tall;
    row(ctx, LIST.x, y, LIST.width, LIST.tall, false);
    text(ctx, name, LIST.x + 20, y + 39, 30, { align: 'left', maxWidth: LIST.width - 40 });
  });
}

export const WE_FRAME = {
  label: 'WE',
  draw(ctx, width, height, info, safeTop, safeBottom) {
    header(ctx, sentence(info.kicker));
    teamChip(ctx, info);
    const top = height - safeBottom - 30 - 72 - 2 * LINE;
    caption(ctx, LEFT, top, AREA, 72);
    const name = sentence(info.name);
    text(ctx, name, LEFT + 24, top + 52, 44, { color: '#fff', weight: 700, align: 'left' });
    [
      [sentence(info.heroLabel), info.hero],
      ['Matchday', info.week],
    ].forEach(([label, value], i) => {
      const y = top + 72 + i * LINE;
      row(ctx, LEFT, y, AREA, LINE, false);
      text(ctx, label, LEFT + 24, y + 42, 30, { align: 'left' });
      text(ctx, value, LEFT + AREA - 24, y + 42, 30, {
        align: 'right',
        weight: 700,
        maxWidth: 760,
      });
    });
  },
  /* the monthly table or champion squad, in this look */
  panel(ctx, info) {
    if (info.table) {
      const teams = info.table.map((team, i) => ({ ...team, title: team.name, isLeader: !i }));
      paintTeamRows(ctx, teams, 260, teams.length > 4 ? 76 : 96);
    } else if (info.squad) squadList(ctx, info.squad);
  },
};
