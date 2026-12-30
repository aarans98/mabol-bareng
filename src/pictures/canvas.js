/* Drawing helpers shared by every picture. Pictures are designed on a 1080 px wide canvas. */
export const WIDTH = 1080;

const FONTS = {
  menu: "Verdana,'DejaVu Sans',Geneva,sans-serif",
  tall: "'Anton','Arial Narrow',sans-serif",
  comic: "'Bangers','Arial Narrow',sans-serif",
  hand: "'Permanent Marker',cursive",
  royal: "'Cinzel',Georgia,serif",
  condensed: "'Barlow Condensed','Arial Narrow',sans-serif",
  rounded: "'Plus Jakarta Sans','Barlow',sans-serif",
  pixel: "'DotGothic16',Verdana,monospace",
  jpn: "'Dela Gothic One','Arial Black',sans-serif",
  banner: "'Titan One','Arial Black',sans-serif",
};

/** Text that shrinks until it fits maxWidth. */
export function drawText(ctx, text, x, y, size, options = {}) {
  const {
    font = 'tall',
    color = '#fff',
    align = 'center',
    maxWidth = 960,
    weight = 400,
    stroke,
    strokeWidth = 10,
    glow,
    letterSpacing = 0,
  } = options;
  const label = String(text);
  ctx.save();
  ctx.textAlign = align;
  ctx.letterSpacing = `${letterSpacing}px`;
  let fontSize = size;
  const applyFont = () => (ctx.font = `${weight} ${fontSize}px ${FONTS[font]}`);
  applyFont();
  while (fontSize > 20 && ctx.measureText(label).width > maxWidth) {
    fontSize -= 3;
    applyFont();
  }
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 30;
  }
  if (stroke) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(label, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(label, x, y);
  ctx.restore();
}

export function linearGradient(ctx, x0, y0, x1, y1, colors) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

/** Darkens from transparent at fromY to solid at toY. */
export function fade(ctx, fromY, toY, rgb) {
  ctx.fillStyle = linearGradient(ctx, 0, fromY, 0, toY, [`rgba(${rgb},0)`, `rgba(${rgb},.88)`]);
  ctx.fillRect(0, Math.min(fromY, toY), WIDTH, Math.abs(toY - fromY));
}

export function polygon(ctx, points, fill, stroke, lineWidth) {
  ctx.beginPath();
  points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** A filled and/or outlined box. Boxes on the pictures always have square corners. */
export function drawBox(ctx, x, y, width, height, fill, stroke, lineWidth) {
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function star(ctx, x, y, radius, fill, stroke, lineWidth = 4, tips = 5, innerRatio = 0.45) {
  const points = Array.from({ length: tips * 2 }, (_, i) => {
    const angle = (Math.PI * i) / tips - Math.PI / 2;
    const reach = i % 2 ? radius * innerRatio : radius;
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
  });
  polygon(ctx, points, fill, stroke, lineWidth);
}

export function seededRandom(seed) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

export function football(ctx, x, y, radius, light = '#fff', dark = '#15151a') {
  const fifth = (i) => (i * Math.PI * 2) / 5;
  const circle = () => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 7);
  };
  const patch = (cx, cy, size, rotation) => {
    const points = Array.from({ length: 5 }, (_, i) => {
      const angle = rotation + fifth(i) - Math.PI / 2;
      return [cx + Math.cos(angle) * size, cy + Math.sin(angle) * size];
    });
    polygon(ctx, points, dark);
  };
  ctx.save();
  circle();
  ctx.fillStyle = light;
  ctx.fill();
  ctx.clip();
  patch(x, y, radius * 0.36, 0);
  for (let i = 0; i < 5; i++) {
    const angle = fifth(i) - Math.PI / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    patch(x + cos * radius * 0.96, y + sin * radius * 0.96, radius * 0.3, Math.PI + fifth(i));
    ctx.beginPath();
    ctx.moveTo(x + cos * radius * 0.36, y + sin * radius * 0.36);
    ctx.lineTo(x + cos * radius * 0.75, y + sin * radius * 0.75);
    ctx.lineWidth = radius * 0.05;
    ctx.strokeStyle = dark;
    ctx.stroke();
  }
  ctx.restore();
  circle();
  ctx.lineWidth = radius * 0.07;
  ctx.strokeStyle = dark;
  ctx.stroke();
}
