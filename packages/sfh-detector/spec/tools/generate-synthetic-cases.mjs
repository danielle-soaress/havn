// Builds the synthetic conformance cases in spec/conformance/synthetic/.
//
//   node packages/sfh-detector/spec/tools/generate-synthetic-cases.mjs
//
// Each case is a timeline of hand shapes. The expected confirmations are
// derived here from the timeline and the current gesture-rules.json, with
// margins clear of every threshold (see spec/README.md, "Numbers").
// Regenerate after any change to the rules and review the diff.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const specDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(specDir, 'conformance', 'synthetic');
const rules = JSON.parse(readFileSync(join(specDir, 'gesture-rules.json'), 'utf8'));

// --- Hand shapes ---------------------------------------------------------
// Local units: wrist at the origin, y up toward the fingers, 1 unit = hand
// scale (wrist to middle MCP). The thumb side is at negative x.

const PALM = { 0: [0, 0], 5: [-0.35, 0.95], 9: [0, 1], 13: [0.3, 0.95], 17: [0.55, 0.85] };

const FINGERS_EXTENDED = {
  6: [-0.38, 1.4], 7: [-0.4, 1.65], 8: [-0.42, 1.88],
  10: [0, 1.48], 11: [0, 1.76], 12: [0, 2],
  14: [0.32, 1.4], 15: [0.34, 1.65], 16: [0.35, 1.85],
  18: [0.6, 1.2], 19: [0.63, 1.4], 20: [0.66, 1.58],
};

const FINGERS_CURLED = {
  6: [-0.36, 1.15], 7: [-0.34, 0.9], 8: [-0.3, 0.72],
  10: [0, 1.2], 11: [0.02, 0.95], 12: [0.03, 0.75],
  14: [0.3, 1.12], 15: [0.3, 0.9], 16: [0.28, 0.72],
  18: [0.56, 1], 19: [0.54, 0.82], 20: [0.5, 0.68],
};

const THUMB_OUT = { 1: [-0.3, 0.25], 2: [-0.55, 0.45], 3: [-0.75, 0.62], 4: [-0.92, 0.78] };
// Folded across the palm, the tip at the ring finger (thumb_across ~0.65),
// at the pinky (~0.92) or, short of the signal, only at the middle (~0.4).
const THUMB_TO_RING = { 1: [-0.25, 0.25], 2: [-0.35, 0.45], 3: [-0.1, 0.55], 4: [0.2, 0.55] };
const THUMB_TO_PINKY = { 1: [-0.25, 0.25], 2: [-0.33, 0.45], 3: [0.05, 0.55], 4: [0.45, 0.62] };
const THUMB_TO_MIDDLE = { 1: [-0.25, 0.25], 2: [-0.35, 0.45], 3: [-0.2, 0.55], 4: [-0.02, 0.6] };
// Ordinary fist: the thumb outside, over the index and middle (~0.23).
const THUMB_OVER_FINGERS = { 1: [-0.3, 0.25], 2: [-0.5, 0.45], 3: [-0.42, 0.75], 4: [-0.15, 0.85] };
// A fist toward the camera: the thumb is hidden and MediaPipe guesses its tip
// near the index (~0.13), as seen on camera.
const THUMB_HIDDEN = { 1: [-0.3, 0.25], 2: [-0.45, 0.42], 3: [-0.4, 0.62], 4: [-0.25, 0.8] };

function shape(...parts) {
  const points = Object.assign({}, PALM, ...parts);
  return Array.from({ length: 21 }, (_, i) => points[i]);
}

function between(a, b, k) {
  return a.map(([ax, ay], i) => [ax + (b[i][0] - ax) * k, ay + (b[i][1] - ay) * k]);
}

const palmThumbIn = shape(FINGERS_EXTENDED, THUMB_TO_RING);
const fistOverThumb = shape(FINGERS_CURLED, THUMB_TO_RING);

const SHAPES = {
  open_thumb_out: shape(FINGERS_EXTENDED, THUMB_OUT), // none
  palm_thumb_in: palmThumbIn, // pose 1
  closing: between(palmThumbIn, fistOverThumb, 0.5), // none: fingers half closed
  fist_over_thumb: fistOverThumb, // pose 2
  palm_thumb_to_pinky: shape(FINGERS_EXTENDED, THUMB_TO_PINKY), // pose 1
  fist_over_thumb_to_pinky: shape(FINGERS_CURLED, THUMB_TO_PINKY), // pose 2
  palm_thumb_to_middle: shape(FINGERS_EXTENDED, THUMB_TO_MIDDLE), // none: thumb short of the ring finger
  fist_over_thumb_to_middle: shape(FINGERS_CURLED, THUMB_TO_MIDDLE), // pose 2: the thumb is not checked
  fist_thumb_outside: shape(FINGERS_CURLED, THUMB_OVER_FINGERS), // pose 2: an ordinary fist looks the same
  fist_thumb_hidden: shape(FINGERS_CURLED, THUMB_HIDDEN), // pose 2
};

// --- Placing a shape in the frame -----------------------------------------
// wrist is in aspect-corrected units (frame heights); scale is the hand scale
// in frame heights; mirror flips the hand (the other hand, or a mirrored camera).

const RIGHT = { wrist: [0.67, 0.8], scale: 0.18, rotation_deg: 0, mirror: false };

function landmarks(shapeName, place, frameSize) {
  const aspect = frameSize.width / frameSize.height;
  const r = (place.rotation_deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return SHAPES[shapeName].map(([lx, ly]) => {
    const x = place.mirror ? -lx : lx;
    const X = place.wrist[0] + place.scale * (x * cos - ly * sin);
    const Y = place.wrist[1] - place.scale * (x * sin + ly * cos);
    return [round4(X / aspect), round4(Y), 0];
  });
}

function round4(v) {
  return Math.round(v * 1e4) / 1e4;
}

function handBox(points) {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const xs = points.map((p) => clamp(p[0]));
  const ys = points.map((p) => clamp(p[1]));
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

// --- Timelines ------------------------------------------------------------

function build(spec) {
  const frameSize = spec.frame_size ?? { width: 1280, height: 720 };
  const fps = spec.fps ?? 30;
  const hands = spec.hands.map((h) => {
    let start = 0;
    const segments = h.segments.map(([shapeName, ms]) => {
      const seg = { shapeName, start, end: start + ms };
      start += ms;
      return seg;
    });
    return { place: h.place ?? RIGHT, segments, end: start };
  });
  const total = Math.max(...hands.map((h) => h.end));

  const frames = [];
  const seen = hands.map((h) => h.segments.map(() => []));
  for (let i = 0; ; i++) {
    const t = Math.round((i * 1000) / fps);
    if (t >= total) break;
    const frame = { t_ms: t, hands: [] };
    hands.forEach((h, hi) => {
      const k = h.segments.findIndex((s) => t >= s.start && t < s.end);
      if (k < 0 || h.segments[k].shapeName === null) return;
      const points = landmarks(h.segments[k].shapeName, h.place, frameSize);
      seen[hi][k].push({ t, points });
      frame.hands.push({ landmarks: points });
    });
    frames.push(frame);
  }

  // Frames of hand `hand` in the given segments, in time order.
  const frames_of = (hand, ...segs) => segs.flatMap((k) => seen[hand][k]);
  const expected = spec.expect({ frames_of }) ?? [];
  return {
    $schema: '../../conformance-case.schema.json',
    name: spec.name,
    description: spec.description,
    source: 'synthetic',
    preset: spec.preset,
    frame_size: frameSize,
    frames,
    expected,
  };
}

// First frame of the run at least `ms` after the run's first frame.
function reached(run, ms) {
  const hit = run.find((f) => f.t - run[0].t >= ms);
  if (!hit) throw new Error(`run never reaches ${ms} ms`);
  return hit;
}

function confirmed(frame, trackId = 0) {
  return { type: 'signal_confirmed', t_ms: frame.t, track_id: trackId, hand_box: handBox(frame.points) };
}

const HOLD = rules.timing.pose_min_hold_ms;
const FIST = rules.presets.standard.fist_hold_ms;

// Shape names, short.
const OPEN = 'open_thumb_out';
const P1 = 'palm_thumb_in';
const MID = 'closing';
const P2 = 'fist_over_thumb';
const FIST_OUT = 'fist_thumb_outside';
const GONE = null; // hand not detected

const LEFT_FAR = { wrist: [0.35, 0.8], scale: 0.16, rotation_deg: 0, mirror: true };
const RIGHT_FAR = { wrist: [1.0, 0.8], scale: 0.16, rotation_deg: 0, mirror: false };

const CASES = [
  {
    name: 'standard-confirmed',
    description: 'Pose 1, then pose 2 held past fist_hold_ms. Confirms once, even though the fist stays closed.',
    preset: 'standard',
    hands: [{ segments: [[OPEN, 500], [P1, 600], [MID, 100], [P2, 5000]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 3), FIST))],
  },
  {
    name: 'standard-confirmed-twice',
    description: 'Two full gestures in a row confirm twice: the engine has no cooldown.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], [P2, 3300], [MID, 100], [P1, 600], [MID, 100], [P2, 3300]] }],
    expect: ({ frames_of }) => [
      confirmed(reached(frames_of(0, 2), FIST)),
      confirmed(reached(frames_of(0, 6), FIST)),
    ],
  },
  {
    name: 'standard-fist-released-early',
    description: 'The fist opens before fist_hold_ms: nothing.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], [P2, 2000], [OPEN, 1000]] }],
    expect: () => [],
  },
  {
    name: 'standard-fist-without-pose1',
    description: 'A fist over the thumb with no pose 1 before it: nothing.',
    preset: 'standard',
    hands: [{ segments: [[OPEN, 600], [MID, 100], [P2, 4000]] }],
    expect: () => [],
  },
  {
    name: 'standard-thumb-outside-fist',
    description:
      'Pose 1, then an ordinary fist with the thumb outside the fingers: in 2D it is pose 2, so it confirms (spec, "Geometry").',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], [FIST_OUT, 4000]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 2), FIST))],
  },
  {
    name: 'standard-fist-thumb-hidden',
    description: 'The full gesture with the fist toward the camera, the hidden thumb placed near the index: confirms.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], ['fist_thumb_hidden', 3500]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 2), FIST))],
  },
  {
    name: 'standard-thumb-to-pinky',
    description: 'The full gesture with the thumb reaching the pinky instead of the ring finger: confirms.',
    preset: 'standard',
    hands: [{ segments: [['palm_thumb_to_pinky', 600], [MID, 100], ['fist_over_thumb_to_pinky', 3500]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 2), FIST))],
  },
  {
    name: 'standard-thumb-to-middle',
    description: 'The full gesture with the thumb stopping at the middle finger, short of the ring finger: nothing.',
    preset: 'standard',
    hands: [{ segments: [['palm_thumb_to_middle', 600], [MID, 100], ['fist_over_thumb_to_middle', 3500]] }],
    expect: () => [],
  },
  {
    name: 'standard-pose1-too-short',
    description: 'Pose 1 shorter than pose_min_hold_ms, then pose 2: nothing.',
    preset: 'standard',
    hands: [{ segments: [[OPEN, 500], [P1, 90], [MID, 100], [P2, 4000]] }],
    expect: () => [],
  },
  {
    name: 'standard-pose1-only',
    description: 'Pose 1 held for a long time, never closed: nothing.',
    preset: 'standard',
    hands: [{ segments: [[P1, 3000], [OPEN, 1000]] }],
    expect: () => [],
  },
  {
    name: 'standard-transition-too-slow',
    description: 'Pose 2 starts more than transition_max_ms after pose 1: nothing.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 1400], [P2, 4000]] }],
    expect: () => [],
  },
  {
    name: 'standard-dropout-tolerated',
    description: 'The hand disappears for ~130 ms during the fist, within dropout_tolerance_ms: still confirms.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], [P2, 1500], [GONE, 100], [P2, 2500]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 2, 4), FIST))],
  },
  {
    name: 'standard-dropout-too-long',
    description: 'The hand disappears for ~430 ms during the fist, past dropout_tolerance_ms: the fist run ends, nothing.',
    preset: 'standard',
    hands: [{ segments: [[P1, 600], [MID, 100], [P2, 1500], [GONE, 400], [P2, 2500]] }],
    expect: () => [],
  },
  {
    name: 'standard-low-fps',
    description: 'The full gesture at 10 frames per second and 4:3, as on a modest device: confirms. The rules count milliseconds, not frames.',
    preset: 'standard',
    fps: 10,
    frame_size: { width: 640, height: 480 },
    hands: [{ segments: [[OPEN, 500], [P1, 600], [MID, 200], [P2, 3500]] }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 3), FIST))],
  },
  {
    name: 'standard-mirrored-rotated',
    description: 'The other hand (mirrored), rotated 25 degrees and smaller: confirms.',
    preset: 'standard',
    hands: [{
      place: { wrist: [0.8, 0.85], scale: 0.15, rotation_deg: 25, mirror: true },
      segments: [[OPEN, 300], [P1, 600], [MID, 100], [P2, 3500]],
    }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 3), FIST))],
  },
  {
    name: 'standard-hand-too-small',
    description: 'The full gesture with a hand scale below hand.min_scale: the hand is ignored, nothing.',
    preset: 'standard',
    hands: [{
      place: { wrist: [0.67, 0.8], scale: 0.03, rotation_deg: 0, mirror: false },
      segments: [[P1, 600], [MID, 100], [P2, 3500]],
    }],
    expect: () => [],
  },
  {
    name: 'standard-two-hands-no-mixing',
    description: 'One hand shows pose 1, the other closes a fist: each hand counts alone, nothing.',
    preset: 'standard',
    hands: [
      { place: LEFT_FAR, segments: [[P1, 600], [OPEN, 4100]] },
      { place: RIGHT_FAR, segments: [[OPEN, 700], [P2, 4000]] },
    ],
    expect: () => [],
  },
  {
    name: 'standard-second-hand-confirms',
    description: 'One hand stays open while the other makes the full gesture: confirms on the second track.',
    preset: 'standard',
    hands: [
      { place: LEFT_FAR, segments: [[OPEN, 5000]] },
      { place: RIGHT_FAR, segments: [[OPEN, 300], [P1, 600], [MID, 100], [P2, 3500], [OPEN, 500]] },
    ],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(1, 3), FIST), 1)],
  },
  {
    name: 'standard-open-hand-only',
    description: 'An open hand with the thumb out, half closing now and then: nothing.',
    preset: 'standard',
    hands: [{ segments: [[OPEN, 800], [MID, 200], [OPEN, 800], [MID, 200], [OPEN, 800]] }],
    expect: () => [],
  },
  {
    name: 'repetitions-confirmed',
    description: 'The signal made three times, about 1 s apart, within max_gap_ms: confirms on the third.',
    preset: 'repetitions',
    hands: [{
      segments: [
        [OPEN, 300],
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [OPEN, 500],
      ],
    }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 11), HOLD))],
  },
  {
    name: 'repetitions-hand-lost-briefly',
    description: 'The hand disappears for ~730 ms between the first and second signal, within track_lost_after_ms: the count survives and the third signal confirms.',
    preset: 'repetitions',
    hands: [{
      segments: [
        [P1, 400], [MID, 100], [P2, 400],
        [GONE, 700],
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [P1, 400], [MID, 100], [P2, 400],
        [OPEN, 500],
      ],
    }],
    expect: ({ frames_of }) => [confirmed(reached(frames_of(0, 10), HOLD))],
  },
  {
    name: 'repetitions-gap-too-long',
    description: 'The signal once, a pause of about 3 s, then twice more: the pause resets the count, nothing.',
    preset: 'repetitions',
    hands: [{
      segments: [
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [OPEN, 2000],
        [P1, 400], [MID, 100], [P2, 400], [MID, 100],
        [P1, 400], [MID, 100], [P2, 400],
        [OPEN, 500],
      ],
    }],
    expect: () => [],
  },
  {
    name: 'repetitions-fist-hold-not-counted',
    description: 'One signal with the fist held for 5 s: in this preset only repetitions count, nothing.',
    preset: 'repetitions',
    hands: [{ segments: [[P1, 600], [MID, 100], [P2, 5000]] }],
    expect: () => [],
  },
];

// --- Writing --------------------------------------------------------------

function serialize(c) {
  const { frames, expected, ...head } = c;
  const lines = Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  const list = (items) =>
    items.length ? `[\n${items.map((x) => `    ${JSON.stringify(x)}`).join(',\n')}\n  ]` : '[]';
  return `{\n${lines.join('\n')}\n  "frames": ${list(frames)},\n  "expected": ${list(expected)}\n}\n`;
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) {
  if (f.endsWith('.json')) rmSync(join(outDir, f));
}
for (const spec of CASES) {
  const c = build(spec);
  writeFileSync(join(outDir, `${c.name}.json`), serialize(c));
  console.log(`${c.name}: ${c.frames.length} frames, ${c.expected.length} confirmation(s)`);
}
