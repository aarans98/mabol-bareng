/* Helpers the theme decorations share. */
import { drawText } from '../../canvas.js';

const CENTRE = 540;

/** Text sized for a headline, centred on the picture. */
export const headline = (ctx, label, y, size, options) =>
  drawText(ctx, label, CENTRE, y, size, { maxWidth: 760, ...options });

/** Draws something slightly turned around the headline's centre. */
export function tilted(ctx, y, angle, draw) {
  ctx.save();
  ctx.translate(CENTRE, y);
  ctx.rotate(angle);
  draw();
  ctx.restore();
}

/** The four corners, each with the direction that points into the picture. */
export const corners = (width, height, inset) => [
  [inset, inset, 1, 1],
  [width - inset, inset, -1, 1],
  [inset, height - inset, 1, -1],
  [width - inset, height - inset, -1, -1],
];
