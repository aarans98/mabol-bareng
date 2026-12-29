/* Entry point for drawing: photo (or a placeholder) underneath, see-through design on top. */
import { drawCoverPhoto, photo } from './assets.js';
import { paintMedal } from './medal.js';
import { WIDTH, drawText, linearGradient } from './canvas.js';
import { FRAMES } from './frames.js';
import { paintPanel } from './panel.js';
import { paintPlayerStats } from './playerStatsPicture.js';
import { STRIP_HEIGHT, paintStatStrip } from './statStrips.js';
import { paintSummary } from './summaryPicture.js';
import { SUMMARY_DESIGNS } from './summaryStyles.js';

/* distance from the foot of the picture to the middle of the stat strip */
const STAT_CENTRE = 108;
const POST_HEIGHT = 1350;
const STORY_HEIGHT = 1920;
const STORY_SAFE_AREA = { top: 170, bottom: 200 };

function paintPlaceholder(ctx, height, hasTable) {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, ['#8fa0c4', '#3d4a6b']);
  ctx.fillRect(0, 0, WIDTH, height);
  if (hasTable) return;
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.arc(540, height * 0.37, 150, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(540, height * 0.72, 310, 290, 0, Math.PI, 0);
  ctx.fill();
  drawText(ctx, 'UPLOAD YOUR PHOTO', 540, height * 0.56, 60);
}

/** What sits under the design: the user's photo, or a backdrop until one is added. */
function paintBackground(ctx, height, subject) {
  if (photo.image) return drawCoverPhoto(ctx, height);
  if (!subject.tiles) return paintPlaceholder(ctx, height, Boolean(subject.table));
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, height, ['#1d2f6e', '#060b1f']);
  ctx.fillRect(0, 0, WIDTH, height);
}

/** @param scale 2 gives a 2160 px wide picture for downloading */
export function paintPicture(canvas, subject, { design, isStory, isFrameOnly = false, scale = 1 }) {
  const height = isStory ? STORY_HEIGHT : POST_HEIGHT;
  const { top, bottom } = isStory ? STORY_SAFE_AREA : { top: 0, bottom: 0 };
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';

  if (subject.matches) {
    const paint = SUMMARY_DESIGNS[design]?.draw || paintSummary;
    return paint(ctx, WIDTH, height, subject, isFrameOnly, top, bottom);
  }
  if (!isFrameOnly) paintBackground(ctx, height, subject);

  /* the design is painted on its own layer, so it can be faded as one piece */
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const layerCtx = layer.getContext('2d');
  layerCtx.scale(scale, scale);
  layerCtx.imageSmoothingQuality = 'high';
  if (subject.tiles) {
    paintPlayerStats(layerCtx, WIDTH, height, subject, design, top, bottom, isFrameOnly);
  } else {
    /* a player's stats take a strip at the foot, so the frame's own text moves up for them */
    const badges = (subject.badges || []).filter((badge) => badge.isShown);
    const foot = badges.length ? bottom + STRIP_HEIGHT : bottom;
    (FRAMES[design] || FRAMES.matchday).draw(layerCtx, WIDTH, height, subject, top, foot);
    paintPanel(layerCtx, subject, top);
    if (subject.medal) paintMedal(layerCtx, 250, top + 390);
    paintStatStrip(layerCtx, design, badges, subject, height - bottom - STAT_CENTRE);
  }
  ctx.globalAlpha = 1 - photo.transparency;
  ctx.drawImage(layer, 0, 0, WIDTH, height);
  ctx.globalAlpha = 1;
}
