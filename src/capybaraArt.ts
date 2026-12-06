/// <reference types="vite/client" />

import type { Character } from './bearScene';

export type CharacterPose = 'rest' | 'lift-right' | 'press-right' | 'press-left' | 'press-both' | 'mouse'
  | 'tea' | 'phone' | 'sleep' | 'fish' | 'boba' | 'rub' | 'peek' | 'kick' | 'step-a' | 'step-b';

const names = { 一二: ['lulu', '噜噜'], 布布: ['lumei', '噜妹'] } as const;
export const characterName = (character: Character): string => names[character][1];

const files = import.meta.glob<string>('./assets/actions/*.webp', { eager: true, import: 'default', query: '?url' });
const images = new Map<string, HTMLImageElement>();
for (const [file, url] of Object.entries(files)) {
  const image = new Image();
  image.src = url;
  images.set(file.slice('./assets/actions/'.length, -'.webp'.length), image);
}

const handoff = new Image();
handoff.src = new URL('./assets/handoff-motion.webp', import.meta.url).href;

const walks = { 一二: new Image(), 布布: new Image() };
walks.一二.src = new URL('./assets/lulu-walk.webp', import.meta.url).href;
walks.布布.src = new URL('./assets/lumei-walk.webp', import.meta.url).href;

function frame(name: string): HTMLImageElement | undefined {
  const image = images.get(name);
  return image?.complete && image.naturalWidth > 0 ? image : undefined;
}

export function redrawWhenCharacterArtLoads(render: () => void): void {
  for (const image of [...images.values(), handoff, ...Object.values(walks)]) {
    if (!image.complete) image.addEventListener('load', render, { once: true });
  }
}

export function handoffSpritesReady(): boolean {
  return handoff.complete && handoff.naturalWidth > 0 &&
    Object.values(walks).every(image => image.complete && image.naturalWidth > 0) &&
    Boolean(frame('lulu-rest') && frame('lumei-rest'));
}

export function characterSpritesReady(): boolean {
  return Boolean(frame('lulu-rest') && frame('lumei-rest') && frame('pair-contact'));
}

export function characterFrameWidth(character: Character, pose: CharacterPose, height: number): number {
  const name = names[character][0];
  const image = frame(`${name}-${pose}`) ?? frame(`${name}-rest`);
  return image ? height * image.naturalWidth / image.naturalHeight : 0;
}

export function drawCharacterFrame(
  ctx: CanvasRenderingContext2D, character: Character, pose: CharacterPose,
  x: number, feet: number, height: number, mirror = false,
): void {
  const name = names[character][0];
  const image = frame(`${name}-${pose}`) ?? frame(`${name}-rest`);
  if (!image) return;
  const width = height * image.naturalWidth / image.naturalHeight;
  ctx.save();
  ctx.translate(x, feet);
  if (mirror) ctx.scale(-1, 1);
  ctx.drawImage(image, -width / 2, -height, width, height);
  ctx.restore();
}

// Keep in sync with scripts/interpolate-handoff.py.
const handoffTileWidth = 320;
const handoffTileHeight = 256;
const handoffColumns = 8;
export const handoffLastFrame = 36;

export function drawPairFrame(ctx: CanvasRenderingContext2D,
  x: number, feet: number, position: number, mirror: boolean,
): void {
  if (!handoff.complete || !handoff.naturalWidth) return;
  const index = Math.min(handoffLastFrame, Math.max(0, Math.round(position)));
  ctx.save();
  ctx.translate(x, feet);
  if (mirror) ctx.scale(-1, 1);
  ctx.drawImage(handoff,
    index % handoffColumns * handoffTileWidth, Math.floor(index / handoffColumns) * handoffTileHeight,
    handoffTileWidth, handoffTileHeight, -handoffTileWidth / 2, -247, handoffTileWidth, handoffTileHeight);
  ctx.restore();
}

export function drawWalkFrame(ctx: CanvasRenderingContext2D, character: Character, phase: number, height: number): void {
  const width = 192;
  const steps = 24;
  const progress = phase / (Math.PI * 2);
  const index = Math.round((progress - Math.floor(progress)) * steps);
  const scale = height / 235;
  ctx.drawImage(walks[character],
    index % handoffColumns * width, Math.floor(index / handoffColumns) * handoffTileHeight,
    width, handoffTileHeight, -width * scale / 2, -247 * scale,
    width * scale, handoffTileHeight * scale);
}
