import { drawKeyboard, keyboardCenterX, type Facing, type KeyPlacement } from './keyboard';
import { drawMouse, type MousePosition } from './mouse';
import { drawSwivelChair, type ChairMotion } from './swivelChair';
import { clipAboveDesk, drawFishingDesk } from './fishing';
import { drawZzz, type DeskIdlePose } from './idleActions';
import { characterFrameWidth, drawCharacterFrame, type CharacterPose } from './capybaraArt';
import { clamp, mix, oval } from './drawUtils';

export const scene = { width: 600, height: 500 };
export const ink = '#48241c';
export const bearToScene = new DOMMatrix().translate(keyboardCenterX - 7, 318).scale(2).translate(-120, -150);
export type Character = '一二' | '布布';

interface Point {
  x: number;
  y: number;
}

export interface PawMotion {
  aim: Point;
  swing: number;
  pressDepth: number;
  mouseGrip?: number;
}

export interface HeadRubMotion extends Point {
  amount: number;
}

export interface HeadHitArea {
  path: Path2D;
  transform: DOMMatrix;
}

export interface Workstation {
  pressDepths: ReadonlyMap<KeyPlacement, number>;
  mouse: MousePosition;
  devicesFacePet: boolean;
}

const head = new Path2D();
head.ellipse(0, -224, 101, 91, 0, 0, Math.PI * 2);

export function drawSceneChair(
  ctx: CanvasRenderingContext2D, character: Character,
  { camera, swivel = 0 }: Partial<Pick<ChairMotion, 'camera' | 'swivel'>> = {},
): void {
  ctx.save();
  clipAboveDesk(ctx);
  const matrix = camera ? camera.multiply(bearToScene) : bearToScene;
  ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
  drawSwivelChair(ctx, swivel, character === '布布');
  ctx.restore();
}

export function drawWorkstation(
  ctx: CanvasRenderingContext2D, { pressDepths, mouse, devicesFacePet }: Workstation, character: Character, opacity = 1,
): void {
  if (opacity === 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  drawKeyboard(ctx, pressDepths, character, devicesFacePet);
  drawMouse(ctx, mouse, character === '布布', devicesFacePet);
  ctx.restore();
}

function deskIdleAmount(idle: DeskIdlePose): number {
  switch (idle.kind) {
    case 'tea': return idle.pose.mugLift;
    case 'boba': return idle.pose.cupLift;
    case 'phone': return idle.pose.phoneLift;
    case 'sleep': return idle.pose.sleepPose;
  }
}

export const seatedSprite = { x: keyboardCenterX - 5, feet: 414, height: 356 };
const spriteHeight = seatedSprite.height;
const pawAnchors = {
  // Coordinates measured in the complete, generated frame (from the top left).
  一二: { 'lift-right': [[0.85, 0.69]], 'press-left': [[0.20, 0.80]],
    'press-right': [[0.83, 0.81]], 'press-both': [[0.31, 0.81], [0.78, 0.76]] },
  布布: { 'lift-right': [[0.83, 0.73]], 'press-left': [[0.23, 0.87]],
    'press-right': [[0.76, 0.87]], 'press-both': [[0.27, 0.88], [0.79, 0.84]] },
} as const;

export function drawBearScene(
  ctx: CanvasRenderingContext2D, left: PawMotion | null, right: PawMotion | null,
  workstation: Workstation, character: Character, facing: Facing, rub: HeadRubMotion,
  sweat: { elapsedMs: number; opacity: number } | null, chair?: ChairMotion, workstationOpacity = 1,
  idle?: DeskIdlePose | null,
): HeadHitArea {
  const l = left?.swing ?? 0;
  const r = right?.swing ?? 0;
  const active = l >= r ? left : right;
  const reach = active?.swing ?? 0;
  const pressed = reach >= 0.72;
  const mouse = (left?.mouseGrip ?? 0) > 0.45;
  const side = l >= r ? -1 : 1;
  const both = l >= 0.72 && r >= 0.72 && !mouse;
  const idleAmount = idle ? deskIdleAmount(idle) : 0;
  const pose: CharacterPose = idle && idleAmount > 0.32 && reach < 0.22 ? idle.kind
    : rub.amount > 0.35 ? 'rub'
    : mouse && reach > 0.42 ? 'mouse'
    : both ? 'press-both'
    : pressed ? side < 0 ? 'press-left' : 'press-right'
    : reach > 0.22 ? 'lift-right' : 'rest';
  const mirror = pose === 'lift-right' && side < 0;
  const sleep = idle?.kind === 'sleep' ? idle.pose : null;
  const idleTilt = idle?.kind === 'tea' || idle?.kind === 'boba' ? idle.pose.headRot : 0;
  const tilt = rub.x * rub.amount * 0.0011 + idleTilt
    + (facing === 'right' ? 0.038 : facing === 'center' ? 0 : -0.017) * reach;
  let x = seatedSprite.x + rub.x * rub.amount * 0.11 - (mouse ? 25 * reach : 0);
  let y = seatedSprite.feet + rub.y * rub.amount * 0.06 + idleAmount * 5;
  const anchors = pawAnchors[character];
  const contacts: DOMPoint[] = [];
  if (active && (pose === 'lift-right' || pose === 'press-left' || pose === 'press-right' || pose === 'press-both')) {
    const width = characterFrameWidth(character, pose, spriteHeight);
    const poses = pose === 'press-both' && left && right ? [left, right] : [active];
    const points = anchors[pose].map(([u, v]) => new DOMMatrix().rotate(tilt * 180 / Math.PI)
      .transformPoint({ x: (u - 0.5) * width * (mirror ? -1 : 1), y: (v - 1) * spriteHeight }));
    // Move the complete sprite by its measured paw position. Dual presses share one whole frame.
    const weight = pressed ? 1 : clamp((reach - 0.22) / 0.5, 0, 1);
    const targetX = poses.reduce((sum, paw, index) => sum + paw.aim.x - points[index].x, 0) / poses.length;
    const targetY = poses.reduce((sum, paw, index) => sum + paw.aim.y - points[index].y, 0) / poses.length;
    x = mix(x, targetX, weight);
    y = mix(y, targetY, weight) - Math.sin(Math.PI * reach) * 16;
    if (pressed) for (const point of points) contacts.push(new DOMPoint(x + point.x, y + point.y));
  }

  const camera = chair?.camera ?? new DOMMatrix();
  const actor = camera.translate(x, y).rotate(tilt * 180 / Math.PI)
    .scale(1, mix(1, 0.91, sleep?.sleepPose ?? 0));
  const drawActor = () => {
    ctx.transform(actor.a, actor.b, actor.c, actor.d, actor.e, actor.f);
    drawCharacterFrame(ctx, character, pose, 0, 0, spriteHeight, mirror);
  };

  drawSceneChair(ctx, character, chair);
  ctx.save();
  drawActor();
  const hit = { path: head, transform: ctx.getTransform() };
  if (sweat?.opacity) {
    const phase = sweat.elapsedMs % 1_200 / 1_200;
    ctx.globalAlpha *= sweat.opacity * Math.sin(Math.PI * phase);
    ctx.fillStyle = '#7fdaf3';
    oval(ctx, 69, -250 + 29 * phase, 5, 9, -0.27);
  }
  ctx.restore();

  if (chair && chair.desk > 0) drawFishingDesk(ctx, chair.desk);
  // Keep the moving keycaps and mouse in front of the generated character.
  drawWorkstation(ctx, workstation, character, workstationOpacity * (1 - (chair?.desk ?? 0)));
  if (contacts.length && !chair) {
    // The same complete frame is visible above the keycaps at its paw contacts.
    // Restrict the foreground to the fingertips so the body and feet stay behind the keys.
    ctx.save();
    ctx.beginPath();
    for (const point of contacts) {
      const top = Math.min(339, point.y - 45);
      ctx.roundRect(point.x - 22, top, 44, point.y + 4 - top, [3, 3, 15, 15]);
    }
    ctx.clip();
    drawActor();
    ctx.restore();
  }
  if (sleep) drawZzz(ctx, sleep.zzzTime, sleep.zzzFade, bearToScene);
  return hit;
}
