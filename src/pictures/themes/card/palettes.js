/* The two card sets. Everything that differs between Hero and Dark is listed here. */
export const HERO = {
  key: 'hero',
  label: 'Hero',
  page: ['#0c2233', '#050b12'],
  card: ['#1d5374', '#0f2f47'],
  plate: '8,24,39',
  line: '#e79a55',
  ink: '#fff3e2',
  soft: '#f0b47c',
  ribbon: ['#7a3d1c', '#f6b27a', '#ffe0bd', '#c9692f'],
  rows: ['rgba(20,62,88,.94)', 'rgba(13,42,62,.94)'],
  lead: '#f3a566',
  leadInk: '#081827',
  tint: '8,24,39',
  isTorn: true,
};

export const DARK = {
  key: 'dark',
  label: 'Dark',
  page: ['#17140d', '#050504'],
  card: ['#1b1a17', '#0e0d0b'],
  plate: '9,9,8',
  line: '#e9cd7a',
  ink: '#f8e7ac',
  soft: '#cdb15f',
  ribbon: ['#6e5a24', '#d9bc67', '#fff3bf', '#a88a3c'],
  rows: ['rgba(30,28,22,.95)', 'rgba(18,17,14,.95)'],
  lead: '#ead58c',
  leadInk: '#0d0c09',
  tint: '9,9,8',
  isTorn: false,
};
