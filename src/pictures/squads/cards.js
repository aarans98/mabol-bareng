/* Team cards, as quiet as UCL's: one plain box with the crest, name and
   players straight on it. Each theme only says which colours it uses. */
const STYLES = {
  royal: { body: 'rgba(9,7,58,.72)', border: 'rgba(190,80,230,.55)', ink: '#fff' },
  daylight: { body: '#fff', border: '#c5cde2', ink: '#0b1d4a' },
  album: { shadow: 'rgba(8,14,38,.55)', body: '#fdf8ea', border: '#fff', width: 6, ink: '#14213d' },
  comic: { shadow: '#111', body: '#fff', border: '#111', width: 6, ink: '#111' },
  paint: { body: 'rgba(6,11,40,.8)', border: 'rgba(255,246,228,.45)', ink: '#fff6e4' },
};

function paintCard(ctx, box, style) {
  if (style.shadow) {
    ctx.fillStyle = style.shadow;
    ctx.fillRect(box.x + 10, box.y + 10, box.width, box.height);
  }
  ctx.fillStyle = style.body;
  ctx.fillRect(box.x, box.y, box.width, box.height);
  ctx.strokeStyle = style.border;
  ctx.lineWidth = style.width || 3;
  ctx.strokeRect(box.x, box.y, box.width, box.height);
}

/** The card for a theme that has its own design, or null. */
export function themeCard(skin) {
  const style = STYLES[skin.key];
  if (!style) return null;
  return (ctx, box) => {
    paintCard(ctx, box, style);
    const names = { font: skin.font, weight: skin.weight, color: style.ink };
    return { heading: names, names };
  };
}
