// Adapter between MediaPipe's HandLandmarker (Tasks Vision) and the engine, so every app
// loads the same model with the same options and reads its results the same way
// (spec/README.md, "Scope"). The engine itself knows nothing about MediaPipe.
//
// It does not depend on @mediapipe/tasks-vision: the types below are the parts of
// MediaPipe's options and results it uses, and MediaPipe's own objects fit them.

import { gestureRules } from './rules.ts';
import type { GestureRules, Hand, Landmark } from './types.ts';

/** The model file named in `mediapipe.model` of the rules. */
export const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export type Delegate = 'GPU' | 'CPU';

/** What `HandLandmarker.createFromOptions` takes. */
export interface LandmarkerOptions {
  baseOptions: { modelAssetPath: string; delegate: Delegate };
  runningMode: 'VIDEO';
  numHands: number;
  minHandDetectionConfidence: number;
  minHandPresenceConfidence: number;
  minTrackingConfidence: number;
}

/** The part of `HandLandmarkerResult` the engine needs. */
export interface LandmarkerResult {
  landmarks: readonly (readonly Point[])[];
  worldLandmarks: readonly (readonly Point[])[];
  handedness: readonly (readonly { categoryName: string; score: number }[])[];
}

interface Point {
  x: number;
  y: number;
  z: number;
}

/**
 * The HandLandmarker options of the rules, in MediaPipe's names. `VIDEO` mode, because
 * the engine needs the frames in order with increasing timestamps.
 */
export function landmarkerOptions(delegate: Delegate, rules: GestureRules = gestureRules): LandmarkerOptions {
  const options = rules.mediapipe;
  return {
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: 'VIDEO',
    numHands: options.num_hands,
    minHandDetectionConfidence: options.min_hand_detection_confidence,
    minHandPresenceConfidence: options.min_hand_presence_confidence,
    minTrackingConfidence: options.min_tracking_confidence,
  };
}

/**
 * The hands of one MediaPipe result, as a frame's `hands`. Keeps `world_landmarks` and
 * `handedness`, which v0.2 ignores but a recorded case keeps.
 */
export function toHands(result: LandmarkerResult): Hand[] {
  return result.landmarks.map((points, i) => {
    const hand: Hand = { landmarks: points.map(toLandmark) };
    const world = result.worldLandmarks[i];
    const side = result.handedness[i]?.[0];
    return {
      ...hand,
      ...(world && { world_landmarks: world.map(toLandmark) }),
      ...(side &&
        (side.categoryName === 'Left' || side.categoryName === 'Right') && {
          handedness: { label: side.categoryName, score: side.score },
        }),
    };
  });
}

function toLandmark(p: Point): Landmark {
  return [p.x, p.y, p.z];
}
