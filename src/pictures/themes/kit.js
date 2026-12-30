/* The parts every themed picture is built from: background, header, panel and lettering. */
import { drawCoverPhoto, drawCrest, photo } from '../assets.js';
import { WIDTH, drawText, linearGradient, drawBox } from '../canvas.js';

export function backdrop(ctx, height, skin) {
  /* a theme may bring its own paper, badge placing and subtitle */
  if (skin.paper) return skin.paper(ctx, height);
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, skin.background);
  ctx.fillRect(0, 0, WIDTH, height);
}

/** The theme's colours, with the user's photo under a tint of them once one is added. */
export function background(ctx, height, skin) {
  backdrop(ctx, height, skin);
  if (!photo.image) return;
  drawCoverPhoto(ctx, height);
  ctx.fillStyle = `rgba(${skin.tint},${0.75 * (1 - photo.transparency)})`;
  ctx.fillRect(0, 0, WIDTH, height);
}

export function text(ctx, skin, value, x, y, size, options = {}) {
  drawText(ctx, value, x, y, size, {
    font: skin.font,
    weight: skin.weight,
    color: skin.ink,
    ...options,
  });
}

/** League name top left and badge top right, as on the UCL pictures. */
export function brand(ctx, skin) {
  if (skin.mark) return skin.mark(ctx);
  drawText(ctx, 'LIGA PROGRAM SEHAT', 80, 108, 34, {
    font: 'condensed',
    weight: 700,
    align: 'left',
    color: skin.text,
    letterSpacing: 6,
    /* dark lettering gets a fine light edge, so it still reads over a photo */
    stroke: skin.outline,
    strokeWidth: 6,
  });
  drawCrest(ctx, 'program', 952, 120, 126);
}

/** Edges, league mark and headline. Returns where the content can start. */
export function header(ctx, skin, height, safeTop, title, subtitle) {
  skin.edges(ctx, WIDTH, height, skin.accent);
  brand(ctx, skin);
  const y = Math.max(280, safeTop + 140);
  skin.title(ctx, title.toUpperCase(), y, skin.accent);
  if (skin.subtitle) skin.subtitle(ctx, subtitle.toUpperCase(), y + 84);
  else
    drawText(ctx, subtitle.toUpperCase(), 540, y + 84, 34, {
      font: 'condensed',
      weight: 700,
      color: skin.text,
      letterSpacing: 4,
      maxWidth: 860,
    });
  return y + 120;
}

/** One box in the theme's style; `lead` marks the leader, `index` alternates the shade. */
export function panel(ctx, skin, x, y, width, height, { lead = false, index = 0 } = {}) {
  const fill = lead ? skin.lead : index % 2 ? skin.panelAlt : skin.panel;
  drawBox(ctx, x, y, width, height, fill, skin.edge, skin.edgeWidth);
}

export const inkOn = (skin, lead) => (lead ? skin.leadInk : skin.ink);

/** Column headings straight on the background. */
export function headings(ctx, skin, y, columns) {
  for (const [label, x, align = 'center'] of columns) {
    drawText(ctx, label, x, y, 28, {
      font: skin.headingFont || 'condensed',
      weight: 700,
      color: skin.text,
      align,
    });
  }
}
