import { describe, expect, it } from 'vitest';
import { gestureRules } from '../src/index.ts';
import { landmarkerOptions, MODEL_URL, toHands, type LandmarkerResult } from '../src/mediapipe.ts';

const point = (x: number, y: number, z: number) => ({ x, y, z });

describe('landmarkerOptions', () => {
  it('passes the rules to MediaPipe in its names', () => {
    const m = gestureRules.mediapipe;
    expect(landmarkerOptions('GPU')).toEqual({
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numHands: m.num_hands,
      minHandDetectionConfidence: m.min_hand_detection_confidence,
      minHandPresenceConfidence: m.min_hand_presence_confidence,
      minTrackingConfidence: m.min_tracking_confidence,
    });
  });

  it('loads the model the rules name', () => {
    expect(MODEL_URL.endsWith(`/${gestureRules.mediapipe.model}`)).toBe(true);
  });
});

describe('toHands', () => {
  it('turns each hand into landmarks, world landmarks and handedness', () => {
    const result: LandmarkerResult = {
      landmarks: [[point(0.1, 0.2, 0.3), point(0.4, 0.5, 0.6)]],
      worldLandmarks: [[point(1, 2, 3)]],
      handedness: [[{ categoryName: 'Left', score: 0.9 }]],
    };
    expect(toHands(result)).toEqual([
      {
        landmarks: [
          [0.1, 0.2, 0.3],
          [0.4, 0.5, 0.6],
        ],
        world_landmarks: [[1, 2, 3]],
        handedness: { label: 'Left', score: 0.9 },
      },
    ]);
  });

  it('leaves out what MediaPipe did not give', () => {
    const result: LandmarkerResult = {
      landmarks: [[point(0.5, 0.5, 0)]],
      worldLandmarks: [],
      handedness: [[{ categoryName: 'Unknown', score: 0.5 }]],
    };
    expect(toHands(result)).toEqual([{ landmarks: [[0.5, 0.5, 0]] }]);
  });

  it('gives no hands for an empty frame', () => {
    expect(toHands({ landmarks: [], worldLandmarks: [], handedness: [] })).toEqual([]);
  });
});
