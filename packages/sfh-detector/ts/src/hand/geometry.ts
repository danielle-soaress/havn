// Math on landmarks (spec/README.md, "Geometry" and "Numbers").
// Every formula keeps the spec's operand order, so the Python port gets the
// same result to the bit. Nothing here knows about poses or rules.

import type { HandBox, Landmark } from '../types.ts';

export const LANDMARK_COUNT = 21;

// MediaPipe hand model indices used by the rules.
export const WRIST = 0;
export const THUMB_TIP = 4;
export const INDEX_MCP = 5;
export const MIDDLE_MCP = 9;
export const RING_MCP = 13;
export const PINKY_MCP = 17;

/** PIP and tip of the four fingers: index, middle, ring, pinky. */
export const FINGERS: readonly (readonly [pip: number, tip: number])[] = [
  [6, 8],
  [10, 12],
  [14, 16],
  [18, 20],
];

/** A landmark's position in aspect-corrected coordinates: one unit is one frame height. */
export interface Coord {
  X: number;
  Y: number;
}

/** `X = x × width / height`, `Y = y`, so a circle in the image stays a circle. */
export function toCoords(landmarks: readonly Landmark[], width: number, height: number): Coord[] {
  return landmarks.map(([x, y]) => ({ X: (x * width) / height, Y: y }));
}

/** The point at index `i`. Frames are checked first, so it is always there. */
export function coordAt(coords: readonly Coord[], i: number): Coord {
  const p = coords[i];
  if (p === undefined) throw new Error(`missing landmark ${i}`);
  return p;
}

export function dist(a: Coord, b: Coord): number {
  const dx = a.X - b.X;
  const dy = a.Y - b.Y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Hand scale `S = dist(P0, P9)`: wrist to the middle finger's MCP. */
export function handScale(coords: readonly Coord[]): number {
  return dist(coordAt(coords, WRIST), coordAt(coords, MIDDLE_MCP));
}

/** Box around the landmarks in 0–1 frame coordinates, each landmark clamped to 0–1 first. */
export function handBox(landmarks: readonly Landmark[]): HandBox {
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const xs = landmarks.map(([x]) => clamp(x));
  const ys = landmarks.map(([, y]) => clamp(y));
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
