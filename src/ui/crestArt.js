/* The shield drawn for a tournament team: team colour, white animal, white rim.
   The same outline is used for the screen (SVG) and for shared pictures (canvas). */
import { findEmblem } from '../config/emblems.js';

export const SHIELD = 'M100 6 L188 34 V108 C188 165 148 200 100 224 C52 200 12 165 12 108 V34 Z';
export const SHIELD_SIZE = { width: 200, height: 230 };
/** Where the 512 x 512 emblem sits inside the shield. */
export const EMBLEM_BOX = { x: 33, y: 42, size: 132 };

/** A darker shade of a #rrggbb colour, for the gradient and the emblem's shadow. */
export const shade = (hex) =>
  `#${[1, 3, 5]
    .map((at) =>
      Math.round(parseInt(hex.slice(at, at + 2), 16) * 0.5)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

export function shieldSvg({ accent, emblem }) {
  const { x, y, size } = EMBLEM_BOX;
  const gradient = `shield-${accent.slice(1)}`;
  const art = findEmblem(emblem)
    .paths.map((d) => `<path d="${d}"/>`)
    .join('');
  const animal = (offset, fill) =>
    `<svg x="${x + offset}" y="${y + offset}" width="${size}" height="${size}" viewBox="0 0 512 512" fill="${fill}">${art}</svg>`;
  return `<svg class="crest crest-custom" viewBox="0 0 ${SHIELD_SIZE.width} ${SHIELD_SIZE.height}" aria-hidden="true"><defs><linearGradient id="${gradient}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${shade(accent)}"/></linearGradient></defs><path d="${SHIELD}" fill="url(#${gradient}) ${accent}" stroke="#fff" stroke-width="8"/>${animal(4, shade(accent))}${animal(0, '#fff')}</svg>`;
}
