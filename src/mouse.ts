import { keyboardDepthAngle } from './keyboard';

export interface MousePosition {
  x: number;
  y: number;
}

export type MouseButton = 0 | 1 | 2; // Left, wheel, right (DOM button numbers).

const buttonRegions = [
  new Path2D('M -20 -31 H 0 V -6.5 Q -10 -6.5 -20 -5 Z'),
  null,
  new Path2D('M 0 -31 H 20 V -5 Q 10 -6.5 0 -6.5 Z'),
];
const pressedFill = '#ffd348';

export const mouseHome: Readonly<MousePosition> = { x: 86, y: 395 };

const ink = '#58342c';
const body = new Path2D(`
  M 0 -30 C -15 -30 -20 -20 -20 -6
  L -20 9 C -20 23 -12 30 0 30
  C 12 30 20 23 20 9 L 20 -6 C 20 -20 15 -30 0 -30 Z
`);
const buttons = new Path2D('M -19 -5 Q 0 -8 19 -5 M 0 -30 V -24 M 0 -12 V -7');

export function drawMouse(ctx: CanvasRenderingContext2D, position: MousePosition, pink: boolean, devicesFacePet: boolean, pressed?: ReadonlySet<MouseButton>): void {
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(devicesFacePet ? Math.PI + keyboardDepthAngle : 0.12);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;

  // 鼠标反向后，底壳仍向画面下方偏移。
  const sideOffset = devicesFacePet ? -3 : 3;
  ctx.translate(0, sideOffset);
  ctx.fillStyle = pink ? '#dc8ea4' : '#a5c9c8';
  ctx.fill(body);
  ctx.stroke(body);
  ctx.translate(0, -sideOffset);
  ctx.fillStyle = pink ? '#ffc6d5' : '#cde5e3';
  ctx.fill(body);
  if (pressed?.size) {
    ctx.save();
    ctx.clip(body);
    ctx.fillStyle = pressedFill;
    for (const button of pressed) {
      const region = buttonRegions[button];
      if (region) ctx.fill(region);
    }
    ctx.restore();
  }
  ctx.stroke(body);

  ctx.lineWidth = 1.6;
  ctx.stroke(buttons);
  ctx.beginPath();
  ctx.roundRect(-3, -24, 6, 12, 3);
  ctx.fillStyle = pressed?.has(1) ? pressedFill : '#fffdf6';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
