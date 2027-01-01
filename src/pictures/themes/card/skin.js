/* The card sets' colours and decorations for the themed tables, results and squads. */
import { drawCrest } from '../../assets.js';
import { WIDTH } from '../../canvas.js';
import { skin } from '../skin.js';
import { page, ribbon, rule, words } from './art.js';

function paper(palette) {
  return (ctx, height) => {
    page(ctx, height, palette);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(0, -150);
    ribbon(ctx, palette, 34);
    ribbon(ctx, palette, 4, 46);
    ctx.restore();
  };
}

function edges(palette) {
  return (ctx, width, height) => {
    ctx.save();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, width - 48, height - 48);
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, width - 72, height - 72);
    ctx.restore();
  };
}

const decor = (palette) => ({
  paper: paper(palette),
  edges: edges(palette),
  mark(ctx) {
    const league = { align: 'left', color: palette.soft, letterSpacing: 10 };
    words(ctx, 'LIGA PROGRAM SEHAT', 70, 122, 36, league);
    drawCrest(ctx, 'program', WIDTH - 130, 112, 112);
  },
  title(ctx, label, y) {
    words(ctx, label, 540, y + 8, 110, { color: palette.ink, letterSpacing: 6, maxWidth: 940 });
    rule(ctx, palette, y + 22, 360);
  },
  subtitle(ctx, label, y) {
    const look = { color: palette.soft, letterSpacing: 7, maxWidth: 760 };
    words(ctx, label, 540, y + 10, 32, look);
  },
});

export const cardSkin = (palette) =>
  skin(palette.key, palette.label, {
    ...decor(palette),
    background: palette.page,
    tint: palette.tint,
    accent: palette.line,
    panel: palette.rows[0],
    panelAlt: palette.rows[1],
    lead: palette.lead,
    ink: palette.ink,
    leadInk: palette.leadInk,
    text: palette.ink,
    edge: palette.line,
    edgeWidth: 2,
  });
