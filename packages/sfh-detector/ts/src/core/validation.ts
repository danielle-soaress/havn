// Rejects invalid input before it can change the engine's state
// (spec/README.md, "Input" and "Open in v0.1": invalid input raises an error).

import { LANDMARK_COUNT } from '../hand/geometry.ts';
import type { Frame, FrameSize, Preset } from '../types.ts';

export function checkOptions(preset: Preset, frameSize: FrameSize): void {
  if (preset !== 'standard' && preset !== 'repetitions') {
    throw new Error(`unknown preset: ${String(preset)}`);
  }
  if (!isPositiveInteger(frameSize.width) || !isPositiveInteger(frameSize.height)) {
    throw new Error(`frame_size must be positive integers, got ${frameSize.width}x${frameSize.height}`);
  }
}

/** `lastT` is the time of the last frame accepted, or null before the first. */
export function checkFrame(frame: Frame, lastT: number | null): void {
  const t = frame.t_ms;
  if (!Number.isInteger(t) || t < 0) {
    throw new Error(`t_ms must be a non-negative integer, got ${t}`);
  }
  if (lastT !== null && t <= lastT) {
    throw new Error(`t_ms must be strictly increasing: ${t} after ${lastT}`);
  }

  frame.hands.forEach((hand, i) => {
    if (hand.landmarks.length !== LANDMARK_COUNT) {
      throw new Error(`hand ${i} at ${t} ms has ${hand.landmarks.length} landmarks, expected ${LANDMARK_COUNT}`);
    }
    if (hand.landmarks.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y))) {
      throw new Error(`hand ${i} at ${t} ms has a landmark that is not a finite number`);
    }
  });
}

function isPositiveInteger(v: number): boolean {
  return Number.isInteger(v) && v > 0;
}
