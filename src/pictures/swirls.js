/* The purple curves in the corners of the Royal theme. */
export function swirls(ctx, width, height) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190,80,230,.4)';
  ctx.lineWidth = 3;
  for (const [ox, oy, dx, dy] of [
    [0, 0, 1, 1],
    [width, 0, -1, 1],
    [0, height, 1, -1],
    [width, height, -1, -1],
  ])
    for (let n = 0; n < 6; n++) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + dy * (70 + n * 26));
      ctx.bezierCurveTo(
        ox + dx * 90,
        oy + dy * (20 + n * 30),
        ox + dx * (40 + n * 20),
        oy + dy * (110 + n * 8),
        ox + dx * (90 + n * 24),
        oy,
      );
      ctx.stroke();
    }
  ctx.restore();
}
