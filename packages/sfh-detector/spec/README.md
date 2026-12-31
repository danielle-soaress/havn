# Signal for Help detector specification

- **Version:** 0.3.0 (provisional)
- **Decisions:** [ADR-008](../../../docs/adrs/008-gesture-rules.md) (gesture rules), [ADR-031](../../../docs/adrs/031-shorter-fist-hold.md) (fist hold), [ADR-012](../../../docs/adrs/012-repository-structure.md) (one spec, two implementations)

This is the contract that the TypeScript (`ts/`) and Python (`python/`) detectors implement. Both must produce the same output for the same input. When this text, the rules file and a conformance case disagree, the implementations wait until the spec is fixed.

**v0.3 is provisional.** The structure, the input and output and the state machine are meant to hold.

## Scope

The spec covers **landmarks → confirmed signal**: given the hand landmarks of each frame, decide when the Signal for Help is confirmed.

It does not cover **image → landmarks**. MediaPipe produces the landmarks, and the web (WASM) and Python builds may give slightly different landmarks for the same image. The Python node may also run at another resolution and frame rate. Conformance cases cannot catch that. To reduce the difference, both platforms load the same model file with the same options (`mediapipe` in the rules file). Reference videos run on both platforms check the end-to-end result by hand.

Out of scope as well: the camera, the image buffer, sending alerts and deciding whether a confirmation opens an alert or joins an open one (ADR-008, `signal_repeated`). The detector only reports confirmations.

## Files

| File | What it holds |
|---|---|
| `README.md` | This text: how the rules are applied |
| `gesture-rules.json` | The values: thresholds, times, tracking, presets, MediaPipe options |
| `gesture-rules.schema.json` | The shape of the rules file and the safe range of every value |
| `conformance-case.schema.json` | The shape of a conformance case |
| `conformance/` | The cases: frames in, expected confirmations out |
| `tools/generate-synthetic-cases.mjs` | Builds the synthetic cases in `conformance/synthetic/` |

## Terms

The words in this spec follow the project [glossary](../../../docs/glossary.md).

- **Pose 1** (`palm_thumb_in`): open hand, the thumb folded across the palm, its tip reaching the base of the ring finger or the pinky.
- **Pose 2** (`fist_over_thumb`): the fingers closed over the folded thumb.
- **Signal:** the gesture itself: pose 1 held, then pose 2 held, on the same hand. Making it again is a **repetition**.
- **Confirmation:** the moment the preset is satisfied (the signal and a held fist, or the signal repeated a number of times). This is the only thing the detector reports, as the `signal_confirmed` event.
- **Track:** one hand followed across frames, with its own state and count.

## Input

```
engine(rules, preset, frame_size, frames) -> confirmations
```

- `rules`: the parsed `gesture-rules.json`, already checked against its schema.
- `preset`: `"standard"` or `"repetitions"`.
- `frame_size`: `{ width, height }` in pixels, as the camera actually delivers them, read from the video. The resolution the node asks for (16:9 by default) may become a point setting, but a camera can deliver something else (many only give 4:3), and the wrong aspect ratio would distort every distance. Used only for the aspect ratio.
- `frames`: in order, each `{ t_ms, hands }`:
  - `t_ms`: the frame's time in integer milliseconds, strictly increasing. Only the differences matter, so it is a monotonic time from any starting point (the timestamp passed to MediaPipe), not the wall clock, which can jump. The wall-clock time of an alert (`detected_at`) is the node's job. The node keeps this clock (`performance.now()` on the web, `time.monotonic()` in Python) and passes the same value to MediaPipe, which also requires it to increase. A camera that stops and restarts keeps the same clock: the gap just ends the runs and loses the tracks. A new engine (a reloaded page, a restarted service) may start a new clock. Frames with no hands still count, since they move time forward.
  - `hands`: the hands MediaPipe returned for that frame, in its order. Each hand is `{ landmarks }`, 21 landmarks `[x, y, z]` in MediaPipe's normalized image coordinates (`x` 0–1 across the width, `y` 0–1 down the height, `z` the depth relative to the wrist). `z` is estimated from a single image and is noisy, so v0.3 ignores it.

A hand may also carry `world_landmarks` (MediaPipe's 21 landmarks in meters around the hand's center) and `handedness` (`Left` or `Right`, with a score), and a recording may say whether its frames were `mirrored`. v0.3 ignores all three. Recorded cases keep them, so a later version can tell the palm from the back of the hand (see the end of this document).

The live detector processes one frame at a time. Implementations expose a streaming form (push a frame, get the confirmations of that frame). The function above is the same thing run over a list. The engine reads the time only from `t_ms`, never from a clock.

Landmark indices (MediaPipe hand model):

| Index | Landmark | Index | Landmark |
|---|---|---|---|
| 0 | wrist | 9, 10, 11, 12 | middle: MCP, PIP, DIP, tip |
| 1, 2, 3, 4 | thumb: CMC, MCP, IP, tip | 13, 14, 15, 16 | ring: MCP, PIP, DIP, tip |
| 5, 6, 7, 8 | index: MCP, PIP, DIP, tip | 17, 18, 19, 20 | pinky: MCP, PIP, DIP, tip |

## Output

A list of confirmations, in frame order. Within one frame, in ascending `track_id`:

```json
{ "type": "signal_confirmed", "t_ms": 4233, "track_id": 0, "hand_box": { "x": 0.41, "y": 0.38, "w": 0.17, "h": 0.36 } }
```

- `t_ms`: the frame where the preset was satisfied.
- `track_id`: the track that confirmed (see Tracking).
- `hand_box`: the box around the 21 landmarks of that hand in that frame, in 0–1 frame coordinates: `x = min(x)`, `y = min(y)`, `w = max(x) − min(x)`, `h = max(y) − min(y)`, with every landmark first clamped to 0–1. This is the `hand_box` stored with the alert image (ADR-008).

## Geometry

All distances use **aspect-corrected** coordinates, so a circle in the image stays a circle: `X = x × width / height`, `Y = y`. The unit is one frame height.

Each hand is measured against its own size, so the rules do not depend on how far the hand is from the camera:

- **Hand scale** `S = dist(P0, P9)` (wrist to the middle finger's MCP). A hand with `S < hand.min_scale` is too small to judge: it is dropped from the frame before tracking.
- **Finger ratio**, for each of the four fingers (index, middle, ring, pinky), with MCP, PIP and tip as in the table above: `ratio = dist(P0, tip) / dist(P0, PIP)`. A finger is **extended** when `ratio ≥ finger_extended_ratio_min` and **curled** when `ratio ≤ finger_curled_ratio_max`.
- **Thumb across the palm:** how far the thumb tip has crossed from the index side toward the pinky side. With `A = P17 − P5` and `B = P4 − P5`: `thumb_across = (B · A) / (A · A)`. About 0 means the thumb tip is at the index's MCP; about 0.4, at the middle's; about 0.7, at the ring's; about 1, at the pinky's; negative, outside the palm on the thumb side. In the signal the thumb reaches the ring finger or the pinky, so the threshold sits between the middle and the ring finger. This does not depend on which hand it is or on a mirrored camera.
- **Thumb near the palm:** with the palm center `C = (P0 + P5 + P9 + P13 + P17) / 5`, `thumb_to_palm_center = dist(P4, C) / S`.

Each hand in each frame gets one class:

| Class | When |
|---|---|
| `palm_thumb_in` (pose 1) | all four fingers extended, `thumb_across ≥` its pose's `thumb_across_min` and `thumb_to_palm_center ≤` its pose's `thumb_to_palm_center_max` |
| `fist_over_thumb` (pose 2) | all four fingers curled |
| `none` | anything else |

Pose 2 does not check the thumb. With the fist toward the camera the thumb is hidden behind the fingers, and MediaPipe guesses its tip near the index, where an ordinary fist with the thumb outside also puts it: in 2D the two fists cannot be told apart. The thumb is checked in pose 1 instead, and the state machine only takes a fist that comes right after pose 1 (within `transition_max_ms`), so the thumb was folded a moment before. An ordinary fist made right after pose 1 also confirms: a false alarm the operator dismisses is better than a real signal missed.

The schema keeps `finger_extended_ratio_min` at 1.05 or more and `finger_curled_ratio_max` at most 1.0, so a hand can never be both poses.

## Tracking

MediaPipe does not give a hand a lasting id, so the engine matches hands across frames itself. Each track keeps the wrist position and hand scale of the last frame it was matched in, and when that was (`last_seen`).

For each frame:

1. Drop every track with `t_ms − last_seen > tracking.track_lost_after_ms`. Its state and count go with it.
2. For every pair of a track and a hand in the frame, `shift = dist(track wrist, hand wrist) / track S`. Keep the pairs with `shift ≤ tracking.match_max_wrist_shift`.
3. Sort the pairs by `shift`, then by track id, then by the hand's position in `hands`, all ascending. Go through them in order and match each pair whose track and hand are both still free.
4. Each hand left free starts a new track, in the order of `hands`. Track ids start at 0 for each run of the engine, go up by one and are never reused.
5. A track with no hand in this frame is **absent** for this frame.

## Pose runs

Each track keeps one run per pose. A run is a stretch of frames in that pose that may skip a few frames:

- A frame in pose P either continues P's run, when `t_ms − last_P ≤ timing.dropout_tolerance_ms`, or starts a new one (`start_P = last_P = t_ms`). Either way, `last_P = t_ms`.
- A frame in the **other** pose ends P's run at once.
- A frame where the hand is `none` or absent ends P's run only when `t_ms − last_P > timing.dropout_tolerance_ms`.
- A run is **held** when `last_P − start_P ≥ timing.pose_min_hold_ms`.

## State machine

Each track is in one phase: `idle`, `open` (pose 1 was held and the hand may close) or `closed` (pose 2 started in time). Diagram: [detector](../../../docs/diagrams/detector/detector.html). The track keeps `open_last`, the time of the last pose 1 frame while `open`.

For each track, in ascending id, first update both runs with the frame's class, then apply the steps below in this order. A step can move the track to a phase whose step comes later in the same frame.

1. **`closed`:**
   - If the pose 2 run has ended, go to `idle`.
   - Else, the first frame where the pose 2 run is held is a **signal**: apply the preset (below).
   - **standard** only: after the signal, the frame where `last_P2 − start_P2 ≥ fist_hold_ms` is a **confirmation**; go to `idle`.
2. **`open`:**
   - Pose 1 frame: `open_last = t_ms`.
   - Pose 2 frame: if `t_ms − open_last ≤ timing.transition_max_ms`, go to `closed`; otherwise go to `idle`.
   - `none` or absent: if `t_ms − open_last > timing.transition_max_ms`, go to `idle`.
3. **`idle`:** if the pose 1 run is held, go to `open` with `open_last = last_P1`.

Going back to `idle` keeps the runs as they are. A fist that is still closed after a confirmation does nothing until the hand shows pose 1 again, so a long fist confirms once. A new signal after that confirms again: the engine has no cooldown, and the node decides whether it is a new alert or a `signal_repeated` (ADR-008).

## Presets

The `admin` picks one per organization (`organization_settings.confirmation_preset`, ADR-008).

- **`standard`:** one signal, then the fist held. The signal itself is not reported. The confirmation comes when the pose 2 run that made the signal reaches `fist_hold_ms`. If that run ends first, nothing is confirmed.
- **`repetitions`:** the signal repeated `times` times, each within `max_gap_ms` of the one before; a held fist adds nothing. `times` counts every signal, the first included: `times: 3` means the gesture made 3 times. At each signal:
  1. If the track's count is above 0 and `t_ms − last_signal > max_gap_ms`, reset the count to 0.
  2. Add 1 to the count and set `last_signal = t_ms`.
  3. If the count reaches `times`, that frame is a **confirmation** and the count goes back to 0.

  After each signal the track goes to `idle`, so the next signal needs pose 1 again.

## Numbers

So both implementations get the same result to the bit:

- Use 64-bit floating point (JavaScript `number`, Python `float`).
- Compute exactly as written: `dist(a, b) = sqrt(dx*dx + dy*dy)` (not `hypot`), the palm center as `(P0 + P5 + P9 + P13 + P17) / 5` summed left to right, and the dot products as `ax*bx + ay*by`.
- The comparisons are the ones written here: `≥` for "held" and "at least", `≤` for "within" and "at most", `>` for "past".
- Synthetic cases keep their values clear of every threshold, so a rounding difference can never change a result. The runner compares `t_ms`, `track_id` and `type` exactly, and `hand_box` within `1e-9`.

## Rules file

- `version` (semver) is stored with every alert as `rules_version`. Any change to a value or to this text raises it.
- `calibrated` is `false` until the values are measured. It goes to `true` with `1.0.0`.
- `mediapipe` holds the options both platforms pass to the HandLandmarker. The minimum confidence lives here: MediaPipe drops hands below it before the engine sees them, so conformance cases do not test it.
- The schema's ranges are chosen so the values can never contradict each other: a finger can never be both extended and curled, and `track_lost_after_ms` is always above `dropout_tolerance_ms`. No extra checks are needed when loading.

## Conformance cases

- **One copy:** both test suites read the files in `conformance/`, never a copy. The runner loads every `*.json` file under it, checks each against `conformance-case.schema.json`, and fails if a file cannot be read or is skipped.
- **Each case:** the frames, the preset and the expected confirmations. It runs against the current `gesture-rules.json`.
- **Synthetic cases** (`conformance/synthetic/`) are built from hand-drawn poses placed, scaled, rotated and mirrored in the frame. Regenerate them after any change to the rules, and review the diff:

  ```
  node packages/sfh-detector/spec/tools/generate-synthetic-cases.mjs
  ```

- **Recorded cases** (`conformance/recorded/`, from H-08 on) hold landmarks recorded in the web node's test mode, with the result a person checked on the video.
- **Changing the rules:** the spec and its cases change first, then the code (ADR-012).

## Open in v0.3

- **All values:** measured in H-08, including the 2 s between repetitions.
- **Normal fist vs fist over the thumb:** v0.3 does not tell them apart (see "Geometry"). Tested on camera, the hidden thumb comes out near the index, like the thumb of an ordinary fist. A later version could use depth: inside the fist the thumb is behind the fingers, outside it is in front. Whether MediaPipe estimates the depth of a hidden thumb well enough is to be checked with recorded cases.
- **Palm or back of the hand:** the signal is made with the palm toward the camera, but v0.3 accepts both sides: in 2D the back of one hand looks like the palm of the other, and rejecting a real signal by mistake is worse than a false alarm the operator dismisses. Measure in H-08 how often the back of the hand fires. If it needs a check, the cues for a later version are:
  - **Depth of the folded thumb** (the strongest): the thumb folds toward the palm, so with the palm forward its tip is in front of the palm, and with the back forward it is behind. Measured with `world_landmarks`, it does not depend on which hand it is.
  - **Mirroring:** MediaPipe's `handedness` assumes a mirrored image; knowing `mirrored` removes the error where every hand comes out swapped.
  - **Vote per track:** a hand does not change sides mid-gesture, so decide its `handedness` by the majority of its frames, not frame by frame.
  - **Agreement:** reject a hand as "back" only when two cues agree, so a doubtful case still confirms.
- **Tracking:** `match_max_wrist_shift` depends on the frame rate, since a hand moves farther between frames at 10 fps. Check it on the slowest device in use.
- **Hands at the edge of the frame:** MediaPipe guesses the landmarks outside the frame. Decide whether to drop hands with landmarks too far outside.
- **Model file:** pin the `.task` file's SHA-256 in `mediapipe` (ADR-013).
- **Invalid input:** times that go backwards or a hand without 21 landmarks. The implementations raise an error; there are no cases for it yet.
- **Trace for white-box checks:** an optional output with, per frame and per track, the class, the phase and the count, compared in the cases as `expected_trace`. Left for when the web node's test mode (H-08) needs it.
- **`standard` also accepting repetitions:** a person who makes the signal quickly and repeatedly, without holding the fist, never confirms in `standard`. Accepting both forms there is left for later; it changes ADR-008.
