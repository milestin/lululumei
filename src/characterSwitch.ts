import { drawCharacterFrame, drawPairFrame, drawWalkFrame, handoffSpritesReady, handoffLastFrame } from './capybaraArt';
import { drawSceneChair, drawWorkstation, seatedSprite, type Character, type Workstation } from './bearScene';
import { mix } from './drawUtils';
import { easeInOut } from './fishingChairMotion';

export const characterSwitchMs = 3_420;
export const switchSpritesReady = handoffSpritesReady;

const floor = 403;
const pairCenter = 310;
const arrivalX = 235;
const departureX = 385;
const parkedSeatX = 394;
const standingHeight = 235;
const between = (time: number, start: number, end: number) => easeInOut((time - start) / (end - start));

function drawWalker(ctx: CanvasRenderingContext2D, character: Character, x: number,
  feet: number, height: number, phase: number, alpha: number, tilt = 0,
): void {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, feet - 7 * Math.abs(Math.sin(phase)));
  ctx.rotate(tilt + Math.sin(phase) * 0.028);
  drawWalkFrame(ctx, character, phase, height);
  ctx.restore();
}

function drawGreeting(ctx: CanvasRenderingContext2D, time: number, mirror: boolean, opacity: number): void {
  if (opacity <= 0) return;
  // Use one registered pose at a time. Hold the contact briefly so the impact reads.
  const frame = 12 * between(time, 835, 1_195)
    + 12 * between(time, 1_195, 1_555)
    + (handoffLastFrame - 24) * between(time, 1_685, 2_105);
  const recoil = Math.sin(Math.PI * between(time, 1_555, 1_800));
  ctx.save();
  ctx.globalAlpha *= opacity;
  drawPairFrame(ctx, pairCenter, floor - 5 * recoil, frame, mirror);
  ctx.restore();
}

export function drawCharacterSwitch(ctx: CanvasRenderingContext2D, time: number, from: Character, to: Character,
  workstation: Workstation,
): void {
  const rollOut = between(time, 0, 740);
  const rollIn = between(time, 2_735, characterSwitchMs);
  const park = rollOut * (1 - rollIn);
  const chairCamera = new DOMMatrix().translate((parkedSeatX - seatedSprite.x) * park, 10 * park);
  const chairSwap = between(time, 2_200, 2_650);
  // Swap colors while the chair is empty and keep it at the same location.
  ctx.save();
  if (chairSwap < 1) drawSceneChair(ctx, from, { camera: chairCamera });
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= chairSwap;
  drawSceneChair(ctx, to, { camera: chairCamera });
  ctx.restore();

  const hop = between(time, 315, 850);
  const outX = mix(seatedSprite.x, departureX, hop);
  const outFeet = mix(seatedSprite.feet, floor, hop) - 29 * Math.sin(Math.PI * hop);
  const join = between(time, 770, 970);
  const split = between(time, 2_070, 2_260);

  if (join < 1) {
    const stand = between(time, 405, 615);
    const height = mix(seatedSprite.height, standingHeight, hop);
    ctx.save();
    ctx.globalAlpha *= (1 - join) * (1 - stand);
    drawCharacterFrame(ctx, from, 'rest', outX, outFeet, height);
    ctx.restore();
    drawWalker(ctx, from, outX, outFeet, height, hop * Math.PI, stand * (1 - join), -0.06 * Math.sin(Math.PI * hop));

    const enter = between(time, 180, 880);
    drawWalker(ctx, to, mix(-95, arrivalX, enter), floor, standingHeight,
      enter * Math.PI * 4, 1 - join);
  }

  drawGreeting(ctx, time, from === '一二', join * (1 - split));

  if (split > 0) {
    const leave = between(time, 2_100, 2_985);
    drawWalker(ctx, from, mix(departureX, 712, leave), floor, standingHeight,
      leave * Math.PI * 6, split);

    const walk = between(time, 2_130, 2_690);
    const settle = between(time, 2_620, 2_940);
    const x = mix(mix(arrivalX, parkedSeatX, walk), seatedSprite.x, rollIn);
    const feet = mix(floor, seatedSprite.feet, settle) - 15 * Math.sin(Math.PI * settle);
    const height = mix(standingHeight, seatedSprite.height, settle);
    drawWalker(ctx, to, x, feet, height, walk * Math.PI * 4, split * (1 - settle));
    ctx.save();
    ctx.globalAlpha *= split * settle;
    drawCharacterFrame(ctx, to, 'rest', x, feet, height);
    ctx.restore();
  }

  ctx.save();
  if (chairSwap < 1) drawWorkstation(ctx, workstation, from);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= chairSwap;
  drawWorkstation(ctx, workstation, to);
  ctx.restore();
}
