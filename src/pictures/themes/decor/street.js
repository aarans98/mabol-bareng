/* Street: torn paper edges and spray strokes. */
import { polygon, seededRandom } from '../../canvas.js';
import { headline } from './shared.js';

export default {
  edges(ctx, width, height) {
    const random = seededRandom(23);
    for (const [from, step] of [
      [0, 1],
      [height, -1],
    ]) {
      const points = [[0, from]];
      for (let x = 0; x <= width; x += 40) points.push([x, from + step * (18 + random() * 26)]);
      polygon(ctx, [...points, [width, from]], '#f4f1e8');
    }
  },
  title(ctx, label, y, accent) {
    const random = seededRandom(7);
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineCap = 'round';
    ctx.lineWidth = 26;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(150 + random() * 60, y - 56 + i * 22);
      ctx.lineTo(880 + random() * 50, y - 62 + i * 22 + random() * 16);
      ctx.stroke();
    }
    ctx.restore();
    headline(ctx, label, y, 84, { stroke: '#101014', strokeWidth: 14 });
  },
};
