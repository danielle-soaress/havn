// Reads one hand of a frame: its size, and which pose it shows
// (spec/README.md, "Geometry").

import {
  FINGERS,
  INDEX_MCP,
  MIDDLE_MCP,
  PINKY_MCP,
  RING_MCP,
  THUMB_TIP,
  WRIST,
  dist,
  handScale,
  coordAt,
  toCoords,
  type Coord,
} from './geometry.ts';
import type { FrameSize, GestureRules, Hand, HandClass, HandMeasures } from '../types.ts';

export type Pose = Exclude<HandClass, 'none'>;
export const PALM_THUMB_IN: Pose = 'palm_thumb_in';
export const FIST_OVER_THUMB: Pose = 'fist_over_thumb';

/** A hand of the current frame, ready for tracking. */
export interface MeasuredHand {
  hand: Hand;
  wrist: Coord;
  scale: number;
  measures: HandMeasures;
  handClass: HandClass;
}

/** Measures and classifies a hand, or returns null when it is too small to judge. */
export function readHand(hand: Hand, frameSize: FrameSize, rules: GestureRules): MeasuredHand | null {
  const coords = toCoords(hand.landmarks, frameSize.width, frameSize.height);
  const scale = handScale(coords);
  if (scale < rules.hand.min_scale) return null;
  const measures = measureHand(coords, scale);
  return { hand, wrist: coordAt(coords, WRIST), scale, measures, handClass: classifyHand(measures, rules.poses) };
}

function measureHand(coords: readonly Coord[], scale: number): HandMeasures {
  return {
    finger_ratios: fingerRatios(coords),
    thumb_across: thumbAcross(coords),
    thumb_to_palm_center: thumbToPalmCenter(coords, scale),
  };
}

/** One class per hand per frame: pose 1, pose 2 or none. */
function classifyHand(measures: HandMeasures, poses: GestureRules['poses']): HandClass {
  const { finger_ratios: ratios, thumb_across: across, thumb_to_palm_center: toCenter } = measures;

  const palm = poses.palm_thumb_in;
  const fingersExtended = ratios.every((r) => r >= palm.finger_extended_ratio_min);
  if (fingersExtended && across >= palm.thumb_across_min && toCenter <= palm.thumb_to_palm_center_max) {
    return 'palm_thumb_in';
  }

  // The thumb is hidden in the fist, so only the fingers count (spec/README.md, "Geometry").
  if (ratios.every((r) => r <= poses.fist_over_thumb.finger_curled_ratio_max)) return 'fist_over_thumb';

  return 'none';
}

/** `dist(P0, tip) / dist(P0, PIP)` for index, middle, ring and pinky. */
function fingerRatios(coords: readonly Coord[]): number[] {
  const wrist = coordAt(coords, WRIST);
  return FINGERS.map(([pip, tip]) => dist(wrist, coordAt(coords, tip)) / dist(wrist, coordAt(coords, pip)));
}

/**
 * How far the thumb tip crossed the palm: about 0 at the index MCP, 1 at the
 * pinky MCP. `(B · A) / (A · A)` with `A = P17 − P5`, `B = P4 − P5`.
 */
function thumbAcross(coords: readonly Coord[]): number {
  const p4 = coordAt(coords, THUMB_TIP);
  const p5 = coordAt(coords, INDEX_MCP);
  const p17 = coordAt(coords, PINKY_MCP);
  const ax = p17.X - p5.X;
  const ay = p17.Y - p5.Y;
  const bx = p4.X - p5.X;
  const by = p4.Y - p5.Y;
  return (bx * ax + by * ay) / (ax * ax + ay * ay);
}

/** `dist(P4, C) / S`, with `C = (P0 + P5 + P9 + P13 + P17) / 5` summed left to right. */
function thumbToPalmCenter(coords: readonly Coord[], scale: number): number {
  const [p0, p5, p9, p13, p17] = [WRIST, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP].map((i) =>
    coordAt(coords, i),
  ) as [Coord, Coord, Coord, Coord, Coord];
  const center: Coord = {
    X: (p0.X + p5.X + p9.X + p13.X + p17.X) / 5,
    Y: (p0.Y + p5.Y + p9.Y + p13.Y + p17.Y) / 5,
  };
  return dist(coordAt(coords, THUMB_TIP), center) / scale;
}
