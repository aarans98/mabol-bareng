/* JPN's colours and decorations for the themed pictures. */
import { skin } from '../skin.js';
import { BLACK, burst, mark, shout, tags, words } from './style.js';

/* a Japanese heading over the titles that have one */
const KANJI = {
  STANDINGS: '順位表',
  SCHEDULE: '試合日程',
  'TEAM SQUADS': '選手紹介',
  'TEAM SQUAD': '選手紹介',
  'FULL TIME': '試合終了',
};

const decor = {
  paper: burst,
  mark,
  edges: (ctx, width, height) => tags(ctx, height),
  title(ctx, label, y) {
    if (KANJI[label]) shout(ctx, KANJI[label], 540, y - 82, 40);
    shout(ctx, label, 540, y + 8, 88, { maxWidth: 960 });
  },
  subtitle(ctx, label, y) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(160, y - 34, 760, 50);
    words(ctx, label, 540, y + 2, 28, { maxWidth: 720 });
  },
};

export const JPN_SKIN = skin('jpn', 'JPN', {
  ...decor,
  background: ['#37b6f5', '#0a3d9c'],
  tint: '10,61,156',
  accent: '#ffd400',
  panel: '#fff',
  panelAlt: '#e8f6ff',
  lead: '#ffe14a',
  ink: BLACK,
  leadInk: BLACK,
  text: '#fff',
  edge: BLACK,
  edgeWidth: 4,
  font: 'jpn',
  headingFont: 'jpn',
  weight: 400,
});
