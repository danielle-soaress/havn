# @havn/sfh-detector

The TypeScript implementation of the Signal for Help detector: given the hand landmarks MediaPipe finds in each camera frame, it tells when the signal is confirmed. It implements [spec v0.2](../spec/README.md) and passes the shared cases in [`spec/conformance/`](../spec/conformance/).

It only detects. The camera and sending alerts belong to the app that uses it (ADR-012). The engine takes landmarks from any source; `@havn/sfh-detector/mediapipe` is an optional adapter for MediaPipe's HandLandmarker, so every app loads the same model with the same options.

## Usage

```ts
import { Engine, type GestureRules } from '@havn/sfh-detector';
import rules from '<path to>/spec/gesture-rules.json';

const detector = new Engine(rules as GestureRules, 'standard', { width: 1280, height: 720 });

// For each frame, with the hands MediaPipe returned and the same timestamp passed to it:
const confirmations = detector.push({ t_ms: timestamp, hands });
for (const c of confirmations) {
  // c.track_id: which hand; c.hand_box: where it is in the frame (0–1)
}
```

- `frameSize` is what the camera actually delivers, not what was asked for.
- `t_ms` is an integer monotonic time (`performance.now()`), strictly increasing.
- `runEngine(rules, preset, frameSize, frames)` runs the same engine over a list of frames, as the tests do.
- An invalid frame throws and leaves the engine as it was.

### With MediaPipe

```ts
import { landmarkerOptions, toHands } from '@havn/sfh-detector/mediapipe';
import { HandLandmarker } from '@mediapipe/tasks-vision';

const landmarker = await HandLandmarker.createFromOptions(fileset, landmarkerOptions('GPU'));

// For each frame:
const hands = toHands(landmarker.detectForVideo(video, timestamp));
const confirmations = detector.push({ t_ms: timestamp, hands });
```

- `landmarkerOptions(delegate)` gives the options of `mediapipe` in the rules, in MediaPipe's names, with the model file.
- `toHands(result)` turns a `HandLandmarkerResult` into a frame's `hands`, keeping `world_landmarks` and `handedness`.
- The adapter does not depend on `@mediapipe/tasks-vision`: the app installs it and chooses its version and where its WASM files come from.

## How the code is organized

`src/index.ts` and `src/mediapipe.ts` are the public API: anything it does not export is internal and may change. Each folder is one stage of a frame, and each module follows one section of the spec:

```
src/
├── index.ts               public API
├── mediapipe.ts           optional adapter: MediaPipe's options and results (@havn/sfh-detector/mediapipe)
├── types.ts               input and output types, named as in the spec's JSON
├── core/                  runs each frame through the stages below
│   ├── engine.ts          Engine: the entry point
│   └── validation.ts      rejects invalid frames before anything changes
├── hand/                  reads one hand of a frame
│   ├── poses.ts           its size and class: pose 1, pose 2 or none
│   └── geometry.ts        plain math: aspect-corrected points, distances, the hand box
├── tracking/              follows each hand across frames
│   └── tracker.ts         Tracker: matches hands to tracks by the wrist
└── gesture/               one track's gesture
    ├── state-machine.ts   SignalStateMachine: idle → open → closed
    ├── pose-runs.ts       PoseRuns: how long the track has kept each pose
    └── presets.ts         standard and repetitions: when signals become a confirmation
```

| Folder | Spec sections |
|---|---|
| `core/` | Input, Output |
| `hand/` | Geometry, Numbers |
| `tracking/` | Tracking |
| `gesture/` | Pose runs, State machine, Presets |

Each frame:

```
Engine.push(frame)                      core/engine.ts
  ├─ checkFrame                         core/validation.ts
  ├─ readHand, for each hand            hand/
  ├─ tracker.update                     tracking/
  └─ for each track: state.step         gesture/
```

Dependencies go one way: `core/` uses the other folders, `gesture/` and `tracking/` use `hand/`, and `hand/` uses none of them. `tracking/` knows nothing about gestures and `hand/geometry.ts` knows nothing about rules, so each part can be read and tested alone.

## Development

```
pnpm --filter @havn/sfh-detector test
pnpm --filter @havn/sfh-detector typecheck
pnpm --filter @havn/sfh-detector lint
```

The tests read `spec/` in place. A rule change goes into the spec and its cases first, then into the code (ADR-012).
