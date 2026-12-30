/* The hand-made looking frames: irregular edges, no straight boxes.
   Seeded randomness keeps each design identical between preview and download. */
import { drawCrest } from './assets.js';
import { drawText, linearGradient, polygon, seededRandom } from './canvas.js';

export const NAVY = '#0b1238';
export const CREAM = '#fff6e4';

/** Blends two #rrggbb (or #rgb) colours; amount 0 gives the first. */
function mix(from, to, amount) {
  const channels = (hex) => {
    const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
    return [1, 3, 5].map((at) => parseInt(full.slice(at, at + 2), 16));
  };
  const target = channels(to);
  const blended = channels(from).map((value, i) =>
    Math.round(value + (target[i] - value) * amount),
  );
  return `rgb(${blended.join(',')})`;
}

/* ----- paint ----- */

const curvePoint = ([a, b, c], t) =>
  [0, 1].map((axis) => (1 - t) ** 2 * a[axis] + 2 * (1 - t) * t * b[axis] + t ** 2 * c[axis]);

/** A dry brush stroke along a curve: many uneven bristles with ragged ends. */
export function brushStroke(ctx, random, curve, width, color, alpha = 1) {
  const [start, , end] = curve;
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const normal = [-(end[1] - start[1]) / length, (end[0] - start[0]) / length];
  const bristles = Math.round(width / 4);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < bristles; i++) {
    const across = i / (bristles - 1) - 0.5;
    const isEdge = Math.abs(across) > 0.36;
    const offset = across * width + (random() - 0.5) * 8;
    const from = random() * (isEdge ? 0.16 : 0.04);
    const to = 1 - random() * (isEdge ? 0.22 : 0.05);
    ctx.globalAlpha = alpha * (isEdge ? 0.55 + random() * 0.45 : 1);
    ctx.lineWidth = isEdge ? 2 + random() * 6 : 7 + random() * 6;
    ctx.beginPath();
    for (let step = 0; step <= 24; step++) {
      const [x, y] = curvePoint(curve, from + ((to - from) * step) / 24);
      const wobble = (random() - 0.5) * 3;
      ctx[step ? 'lineTo' : 'moveTo'](
        x + normal[0] * (offset + wobble),
        y + normal[1] * (offset + wobble),
      );
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function splatter(ctx, random, x, y, spread, color, drops = 40) {
  ctx.fillStyle = color;
  for (let i = 0; i < drops; i++) {
    const angle = random() * Math.PI * 2;
    const distance = random() ** 0.6 * spread;
    const radius = 2 + random() ** 3 * 20 * (1 - distance / (spread * 1.3));
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, radius, 0, 7);
    ctx.fill();
  }
}

function drip(ctx, x, y, length, width, color) {
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + length);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y + length, width * 0.85, 0, 7);
  ctx.fill();
}

const paint = {
  label: 'Paint',
  draw(ctx, width, height, info, safeTop, safeBottom) {
    const random = seededRandom(91);
    const accent = info.accent;
    const base = height - safeBottom;

    /* loose strokes spilling in from the corners and sides */
    brushStroke(
      ctx,
      random,
      [
        [-60, 300],
        [70, 40],
        [520, -20],
      ],
      150,
      accent,
    );
    brushStroke(
      ctx,
      random,
      [
        [-40, 190],
        [90, 30],
        [330, -30],
      ],
      70,
      NAVY,
    );
    brushStroke(
      ctx,
      random,
      [
        [1130, 130],
        [1000, 420],
        [1105, 780],
      ],
      110,
      accent,
    );
    brushStroke(
      ctx,
      random,
      [
        [1120, 260],
        [1040, 440],
        [1120, 620],
      ],
      40,
      CREAM,
    );
    brushStroke(
      ctx,
      random,
      [
        [-50, base - 560],
        [70, base - 400],
        [-10, base - 190],
      ],
      70,
      accent,
    );
    splatter(ctx, random, 430, 70, 150, accent);
    splatter(ctx, random, 990, 760, 140, CREAM, 30);
    splatter(ctx, random, 80, base - 430, 130, NAVY, 30);
    drawCrest(ctx, 'program', 945, safeTop + 130, 170);

    /* headline on a cream swipe */
    brushStroke(
      ctx,
      random,
      [
        [50, safeTop + 135],
        [420, safeTop + 95],
        [800, safeTop + 120],
      ],
      104,
      CREAM,
    );
    ctx.save();
    ctx.translate(420, safeTop + 126);
    ctx.rotate(-0.035);
    drawText(ctx, info.kicker, 0, 0, 48, { font: 'hand', color: NAVY, maxWidth: 650 });
    ctx.restore();

    /* the floor of the picture: layered paint, then the name */
    brushStroke(
      ctx,
      random,
      [
        [-90, base - 30],
        [520, base - 130],
        [1170, base - 20],
      ],
      250,
      NAVY,
    );
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, base - 25, width, safeBottom + 25);
    brushStroke(
      ctx,
      random,
      [
        [-40, base - 175],
        [380, base - 275],
        [850, base - 205],
      ],
      150,
      accent,
    );
    for (const [x, y, size] of [
      [150, base - 180, 70],
      [265, base - 170, 40],
      [690, base - 160, 55],
    ]) {
      drip(ctx, x, y, size, 13, accent);
    }
    ctx.save();
    ctx.translate(70, base - 190);
    ctx.rotate(-0.05);
    drawText(ctx, info.name, 0, 0, 140, {
      font: 'hand',
      align: 'left',
      color: '#fff',
      stroke: NAVY,
      strokeWidth: 20,
      maxWidth: 690,
    });
    ctx.restore();

    /* the number inside a painted ring */
    const ring = [895, base - 330];
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(ring[0], ring[1], 122, 112, -0.2, 0, 7);
    ctx.fill();
    for (const [turn, color, thickness] of [
      [0.4, NAVY, 34],
      [3.6, accent, 26],
    ]) {
      const at = (angle, reach) => [
        ring[0] + Math.cos(angle) * reach,
        ring[1] + Math.sin(angle) * reach,
      ];
      brushStroke(
        ctx,
        random,
        [at(turn, 135), at(turn + 1.2, 215), at(turn + 2.4, 135)],
        thickness,
        color,
      );
    }
    drawText(ctx, info.hero, ring[0], ring[1] + 30, 130, {
      font: 'hand',
      color: NAVY,
      maxWidth: 180,
    });
    drawText(ctx, info.heroLabel, ring[0], ring[1] + 78, 34, {
      font: 'hand',
      color: NAVY,
      maxWidth: 190,
    });

    drawText(
      ctx,
      `${info.teamTitle.toUpperCase()}  •  ${info.week.toUpperCase()}`,
      540,
      base - 42,
      34,
      {
        font: 'condensed',
        weight: 700,
        letterSpacing: 3,
        maxWidth: 940,
      },
    );
  },
};

/* ----- broken stained glass ----- */

/** Irregular ring of triangles between the picture edge and a jagged inner outline. */
export function glassBorder(ctx, random, width, height, depth, colors) {
  const jitter = (amount) => (random() - 0.5) * amount;
  const sides = [
    { length: width, deep: depth.top, outer: (s) => [s, 0], inward: [0, 1] },
    { length: height, deep: depth.side, outer: (s) => [width, s], inward: [-1, 0] },
    { length: width, deep: depth.bottom, outer: (s) => [width - s, height], inward: [0, -1] },
    { length: height, deep: depth.side, outer: (s) => [0, height - s], inward: [1, 0] },
  ];
  for (const { length, deep, outer, inward } of sides) {
    const pieces = Math.round(length / 170);
    const rim = Array.from({ length: pieces + 1 }, (_, i) =>
      outer(Math.min(length, Math.max(0, (length * i) / pieces + (i % pieces ? jitter(70) : 0)))),
    );
    const inner = Array.from({ length: pieces }, (_, i) => {
      const [x, y] = outer((length * (i + 0.5)) / pieces + jitter(90));
      const reach = deep * (0.45 + random() * 0.75);
      return [x + inward[0] * reach, y + inward[1] * reach];
    });
    const shard = (points) => {
      ctx.globalAlpha = 0.8 + random() * 0.2;
      polygon(ctx, points, colors[Math.floor(random() * colors.length)]);
      ctx.globalAlpha = 1;
      polygon(ctx, points, null, CREAM, 5);
    };
    inner.forEach((point, i) => {
      shard([rim[i], rim[i + 1], point]);
      if (i) shard([inner[i - 1], rim[i], point]);
    });
    /* close the gap to the corner */
    const corner = (s, direction) => {
      const [x, y] = outer(s);
      return [x + inward[0] * deep * 0.8 * direction, y + inward[1] * deep * 0.8 * direction];
    };
    shard([rim[0], inner[0], corner(0, 1)]);
    shard([rim[pieces], inner[pieces - 1], corner(length, 1)]);
  }
}

const shatter = {
  label: 'Glass',
  draw(ctx, width, height, info, safeTop, safeBottom) {
    const random = seededRandom(57);
    const accent = info.accent;
    const ink = info.ink;
    const base = height - safeBottom;
    const colors = [
      accent,
      mix(accent, NAVY, 0.3),
      mix(accent, NAVY, 0.6),
      mix(accent, '#ffffff', 0.45),
      NAVY,
    ];

    glassBorder(
      ctx,
      random,
      width,
      height,
      { top: safeTop + 90, side: 72, bottom: safeBottom + 150 },
      colors,
    );

    /* long splinters flying into the picture */
    for (const [points, shade] of [
      [
        [
          [0, base - 640],
          [150, base - 500],
          [0, base - 440],
        ],
        1,
      ],
      [
        [
          [1080, safeTop + 190],
          [940, safeTop + 420],
          [1080, safeTop + 380],
        ],
        3,
      ],
      [
        [
          [0, safeTop + 210],
          [190, safeTop + 300],
          [0, safeTop + 330],
        ],
        2,
      ],
      [
        [
          [1080, base - 640],
          [970, base - 530],
          [1080, base - 500],
        ],
        0,
      ],
    ]) {
      polygon(ctx, points, colors[shade], CREAM, 6);
    }

    polygon(
      ctx,
      [
        [90, safeTop + 52],
        [760, safeTop + 30],
        [805, safeTop + 140],
        [120, safeTop + 168],
      ],
      NAVY,
      CREAM,
      7,
    );
    drawText(ctx, info.kicker, 445, safeTop + 122, 54, { maxWidth: 620, letterSpacing: 2 });
    drawCrest(ctx, 'program', 935, safeTop + 135, 190);

    /* name on a faceted plate */
    const plate = [
      [55, base - 270],
      [720, base - 315],
      [800, base - 180],
      [690, base - 100],
      [80, base - 85],
    ];
    polygon(
      ctx,
      plate,
      linearGradient(ctx, 0, base - 320, 0, base - 80, [accent, mix(accent, NAVY, 0.25)]),
      CREAM,
      10,
    );
    polygon(ctx, [plate[0], plate[1], [330, base - 225]], 'rgba(255,255,255,.22)');
    drawText(ctx, info.name.toUpperCase(), 420, base - 140, 140, { color: ink, maxWidth: 640 });

    /* the number cut like a gem */
    const [cx, cy] = [890, base - 300];
    const gem = [
      [cx - 20, cy - 165],
      [cx + 135, cy - 80],
      [cx + 120, cy + 95],
      [cx - 5, cy + 165],
      [cx - 140, cy + 70],
      [cx - 125, cy - 100],
    ];
    polygon(ctx, gem, NAVY, CREAM, 10);
    gem.forEach((point, i) => {
      polygon(
        ctx,
        [point, gem[(i + 1) % gem.length], [cx, cy]],
        i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.16)',
      );
    });
    drawText(ctx, info.hero, cx, cy + 38, 160, { maxWidth: 200, glow: accent });
    drawText(ctx, info.heroLabel, cx, cy + 96, 40, {
      color: CREAM,
      maxWidth: 200,
      letterSpacing: 3,
    });

    polygon(
      ctx,
      [
        [40, base - 68],
        [1045, base - 80],
        [1020, base - 12],
        [65, base - 4],
      ],
      NAVY,
      CREAM,
      4,
    );
    drawText(
      ctx,
      `${info.teamTitle.toUpperCase()}  •  ${info.week.toUpperCase()}`,
      540,
      base - 28,
      34,
      {
        font: 'condensed',
        weight: 700,
        letterSpacing: 3,
        maxWidth: 920,
      },
    );
  },
};

export const ART_FRAMES = { paint, shatter };
