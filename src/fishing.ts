import { drawCharacterFrame, characterSpritesReady } from './capybaraArt';
import type { Character, HeadHitArea } from './bearScene';

export const fishingFrameMs = 90;
export const fishingEntryFrame = 8;
const sceneScale = 1.68;
const sceneTop = 34;
const head = new Path2D();
head.ellipse(308, 199, 100, 105, 0, 0, Math.PI * 2);

// The desk and lettering are props. The entire pet and fish come from one generated frame.
const desk = new Path2D('M 446 383 C 451 394 429 410 390 416 C 323 425 195 420 110 397 C 84 390 78 377 87 366 C 92 359 102 353 114 350 Z');

export function fishingFramesReady(): boolean {
  return characterSpritesReady();
}

export function drawFishingFrame(ctx: CanvasRenderingContext2D, character: Character,
  elapsedMs: number, titleOpacity: number,
): HeadHitArea {
  const bounce = Math.sin(elapsedMs / fishingFrameMs * Math.PI / 5);
  ctx.save();
  ctx.translate(308, 415 + bounce * 3);
  ctx.rotate(0.018 * bounce);
  drawCharacterFrame(ctx, character, 'fish', 0, 0, 345);
  const tracking = ctx.getTransform().translate(-308, -415);
  ctx.restore();

  drawFishingDesk(ctx, 1);
  ctx.save();
  ctx.globalAlpha *= titleOpacity;
  ctx.font = 'bold 39px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fff9ed';
  ctx.fillStyle = '#5c342a';
  for (const [index, glyph] of [...'摸鱼中…'].entries()) {
    const y = 92 + 44 * index;
    ctx.strokeText(glyph, 116, y);
    ctx.fillText(glyph, 116, y);
  }
  ctx.restore();
  return { path: head, transform: tracking };
}

export function clipAboveDesk(ctx: CanvasRenderingContext2D): void {
  const left = sceneTop + 177 * sceneScale;
  const right = sceneTop + 217 * sceneScale;
  ctx.beginPath();
  ctx.moveTo(0, -160);
  ctx.lineTo(600, -160);
  ctx.lineTo(600, right);
  ctx.lineTo(0, left);
  ctx.closePath();
  ctx.clip();
}

export function drawFishingDesk(ctx: CanvasRenderingContext2D, opacity: number): void {
  ctx.save();
  ctx.globalAlpha *= opacity;
  const grain = ctx.createLinearGradient(0, 351, 0, 423);
  grain.addColorStop(0, '#f5d78e');
  grain.addColorStop(1, '#e8b777');
  ctx.fillStyle = grain;
  ctx.strokeStyle = '#815643';
  ctx.lineWidth = 4;
  ctx.fill(desk);
  ctx.stroke(desk);
  ctx.restore();
}
