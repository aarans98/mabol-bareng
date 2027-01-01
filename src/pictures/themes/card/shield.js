/* Our own card outline: a low gable on top, straight sides, a soft point at the foot. */
export const LEFT = 150;
export const RIGHT = 930;
/* gold or copper rims: [how far outside the card, line width, opacity] */
const RIMS = [
  [0, 8, 1],
  [-16, 2, 0.8],
  [16, 3, 1],
  [27, 1.5, 0.45],
];

/** Traces the outline of a card from top to bottom, grown by `grow` pixels. */
export function shield(ctx, { top, bottom }, grow = 0) {
  const [l, r, t, b] = [LEFT - grow, RIGHT + grow, top - grow, bottom + grow];
  ctx.beginPath();
  ctx.moveTo(l, t + 58);
  ctx.lineTo(l + 64, t + 6);
  ctx.lineTo(430, t + 30);
  ctx.lineTo(540, t - 22 - grow * 0.3);
  ctx.lineTo(650, t + 30);
  ctx.lineTo(r - 64, t + 6);
  ctx.lineTo(r, t + 58);
  ctx.lineTo(r, b - 190);
  ctx.quadraticCurveTo(r, b - 118, r - 90, b - 92);
  ctx.lineTo(540, b);
  ctx.lineTo(l + 90, b - 92);
  ctx.quadraticCurveTo(l, b - 118, l, b - 190);
  ctx.closePath();
}

export function rims(ctx, box, color) {
  ctx.save();
  ctx.strokeStyle = color;
  for (const [grow, width, alpha] of RIMS) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    shield(ctx, box, grow);
    ctx.stroke();
  }
  ctx.restore();
}
