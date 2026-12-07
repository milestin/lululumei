import { drawKeyboard, keyboardCenterX, type KeyPlacement } from './keyboard';
import { drawMouse, type MouseButton, type MousePosition } from './mouse';
import { drawSwivelChair, type ChairMotion } from './swivelChair';
import { clipAboveDesk, drawFishingDesk } from './fishing';
import { drawZzz, type DeskIdlePose } from './idleActions';
import { characterFrameWidth, drawCharacterFrame, type CharacterPose } from './capybaraArt';
import { mix, oval } from './drawUtils';

export const scene = { width: 600, height: 500 };
export const ink = '#48241c';
export const bearToScene = new DOMMatrix().translate(keyboardCenterX - 7, 318).scale(2).translate(-120, -150);
export type Character = '一二' | '布布';

interface Point {
  x: number;
  y: number;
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
  mouseButtons: ReadonlySet<MouseButton>;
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
  ctx: CanvasRenderingContext2D, { pressDepths, mouse, mouseButtons, devicesFacePet }: Workstation, character: Character, opacity = 1,
): void {
  if (opacity === 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  drawKeyboard(ctx, pressDepths, character, devicesFacePet);
  drawMouse(ctx, mouse, character === '布布', devicesFacePet, mouseButtons);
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
  一二: { 'press-left': [[0.20, 0.80]],
    'press-right': [[0.83, 0.81]], 'press-both': [[0.31, 0.81], [0.78, 0.76]] },
  布布: { 'press-left': [[0.23, 0.87]],
    'press-right': [[0.76, 0.87]], 'press-both': [[0.27, 0.88], [0.79, 0.84]] },
} as const;

export function drawBearScene(
  ctx: CanvasRenderingContext2D, l: number, r: number,
  workstation: Workstation, character: Character, rub: HeadRubMotion,
  sweat: { elapsedMs: number; opacity: number } | null, chair?: ChairMotion, workstationOpacity = 1,
  idle?: DeskIdlePose | null,
): HeadHitArea {
  const reach = Math.max(l, r);
  const pressed = reach >= 0.72;
  const side = l >= r ? -1 : 1;
  const both = l >= 0.72 && r >= 0.72;
  const idleAmount = idle ? deskIdleAmount(idle) : 0;
  const pose: CharacterPose = idle && idleAmount > 0.32 && reach < 0.22 ? idle.kind
    : rub.amount > 0.35 ? 'rub'
    : both ? 'press-both'
    : pressed ? side < 0 ? 'press-left' : 'press-right'
    : reach > 0.22 ? 'lift-right' : 'rest';
  const mirror = pose === 'lift-right' && side < 0;
  const sleep = idle?.kind === 'sleep' ? idle.pose : null;
  const idleTilt = idle?.kind === 'tea' || idle?.kind === 'boba' ? idle.pose.headRot : 0;
  const tilt = rub.x * rub.amount * 0.0011 + idleTilt;
  // Typing poses share the same seat anchor. Only head rubs and idle actions move the actor.
  const x = seatedSprite.x + rub.x * rub.amount * 0.11;
  const y = seatedSprite.feet + rub.y * rub.amount * 0.06 + idleAmount * 5;
  const contacts = pressed && (pose === 'press-left' || pose === 'press-right' || pose === 'press-both')
    ? pawAnchors[character][pose].map(([u, v]) => ({
        x: x + (u - 0.5) * characterFrameWidth(character, pose, spriteHeight),
        y: y + (v - 1) * spriteHeight,
      }))
    : [];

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
      const top = point.y - 25;
      ctx.roundRect(point.x - 22, top, 44, point.y + 4 - top, [3, 3, 15, 15]);
    }
    ctx.clip();
    drawActor();
    ctx.restore();
  }
  if (sleep) drawZzz(ctx, sleep.zzzTime, sleep.zzzFade, bearToScene);
  return hit;
}
