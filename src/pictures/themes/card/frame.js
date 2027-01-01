/* A player card on a dark page, and the matching tags for a player's numbers. */
import { polygon } from '../../canvas.js';
import { page, words } from './art.js';
import { namePlate, sideColumn } from './plate.js';
import { rims, shield } from './shield.js';
import { paintWindow } from './window.js';

/* a post is this tall; a story keeps the card the same shape and centres it */
const TALLEST = 1350;

/** Where the kicker, card and league name go between Instagram's header and the foot. */
function layout(safeTop, base) {
  const block = Math.min(base - safeTop, TALLEST);
  const head = safeTop + (base - safeTop - block) / 2;
  return { head, foot: head + block, box: { top: head + 180, bottom: head + block - 80 } };
}

/** The page around the card; the card itself stays clear for the window. */
function surround(ctx, palette, box, height) {
  ctx.save();
  shield(ctx, box);
  ctx.rect(1080, 0, -1080, height);
  ctx.clip('evenodd');
  page(ctx, height, palette);
  ctx.restore();
}

function inside(ctx, palette, box, isOpen) {
  ctx.save();
  shield(ctx, box);
  ctx.clip();
  paintWindow(ctx, palette, box, isOpen);
  ctx.restore();
}

export function cardFrame(palette) {
  function draw(ctx, width, height, info, safeTop, safeBottom, isFrameOnly) {
    const { head, foot, box } = layout(safeTop, height - safeBottom);
    surround(ctx, palette, box, height);
    inside(ctx, palette, box, isFrameOnly);
    rims(ctx, box, palette.line);
    sideColumn(ctx, palette, info, box.top);
    namePlate(ctx, palette, info, box.bottom);
    const kicker = { color: palette.ink, letterSpacing: 7, maxWidth: 960 };
    words(ctx, info.kicker.toUpperCase(), 540, head + 96, 48, kicker);
    const league = { color: palette.soft, letterSpacing: 12 };
    words(ctx, 'LIGA PROGRAM SEHAT', 540, foot - 26, 28, league);
  }
  /* the squad is part of the card, so there is no panel on top */
  return { label: palette.label, draw, panel() {} };
}

/** A clipped-corner tag, filled like a table row and rimmed like the card. */
export function cardBadge(palette) {
  return (ctx, { badge, x, y }) => {
    const tag = [
      [x - 112, y - 38],
      [x + 135, y - 38],
      [x + 135, y + 14],
      [x + 112, y + 38],
      [x - 135, y + 38],
      [x - 135, y - 14],
    ];
    polygon(ctx, tag, palette.rows[0], palette.line, 4);
    const caption = `${badge.value} ${badge.label.toUpperCase()}`;
    words(ctx, caption, x, y + 14, 40, { color: palette.ink, maxWidth: 230 });
  };
}
