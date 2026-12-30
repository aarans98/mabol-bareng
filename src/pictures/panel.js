/* The champion squad, drawn on top of a frame. */
import { drawText, drawBox } from './canvas.js';

export function paintPanel(ctx, info, safeTop) {
  if (info.squad) {
    const half = Math.ceil(info.squad.length / 2),
      y = safeTop + 250;
    drawBox(ctx, 130, y, 820, 120, 'rgba(6,10,26,.66)');
    [info.squad.slice(0, half), info.squad.slice(half)].forEach((row, n) =>
      drawText(ctx, row.join('  •  ').toUpperCase(), 540, y + 50 + n * 48, 38, {
        font: 'condensed',
        weight: 700,
        maxWidth: 780,
      }),
    );
  }
}
