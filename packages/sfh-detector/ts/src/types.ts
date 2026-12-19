// Shapes of the detector's input and output. Field names follow the JSON of
// spec/ (gesture-rules.json, the conformance cases and the alert's hand_box),
// so a parsed file can be passed in as it is.

/** The parsed `gesture-rules.json`, already checked against its schema. */
export interface GestureRules {
  version: string;
  calibrated: boolean;
  mediapipe: {
    model: string;
    model_sha256?: string;
    num_hands: number;
    min_hand_detection_confidence: number;
    min_hand_presence_confidence: number;
    min_tracking_confidence: number;
  };
  hand: {
    min_scale: number;
  };
  poses: {
    palm_thumb_in: {
      finger_extended_ratio_min: number;
      thumb_across_min: number;
      thumb_to_palm_center_max: number;
    };
    fist_over_thumb: {
      finger_curled_ratio_max: number;
    };
  };
  timing: {
    pose_min_hold_ms: number;
    dropout_tolerance_ms: number;
    transition_max_ms: number;
  };
  tracking: {
    match_max_wrist_shift: number;
    track_lost_after_ms: number;
  };
  presets: {
    standard: {
      fist_hold_ms: number;
    };
    repetitions: {
      times: number;
      max_gap_ms: number;
    };
  };
}

export type Preset = 'standard' | 'repetitions';

/** The size the camera actually delivers, in pixels. Only its aspect ratio is used. */
export interface FrameSize {
  width: number;
  height: number;
}

/** A MediaPipe landmark: `[x, y, z]` in normalized image coordinates. v0.2 ignores `z`. */
export type Landmark = readonly [x: number, y: number, z: number];

export interface Hand {
  /** The 21 landmarks of MediaPipe's hand model, in its order. */
  landmarks: readonly Landmark[];
  /** Ignored by v0.2. */
  world_landmarks?: readonly Landmark[];
  /** Ignored by v0.2. */
  handedness?: { label: 'Left' | 'Right'; score: number };
}

export interface Frame {
  /** Monotonic time in integer milliseconds, strictly increasing. Never the wall clock. */
  t_ms: number;
  /** The hands MediaPipe returned for this frame, in its order. */
  hands: readonly Hand[];
}

/** Box around a hand's 21 landmarks, in 0–1 frame coordinates. */
export interface HandBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Confirmation {
  type: 'signal_confirmed';
  t_ms: number;
  track_id: number;
  hand_box: HandBox;
}

/** The class of one hand in one frame. */
export type HandClass = 'palm_thumb_in' | 'fist_over_thumb' | 'none';

/** What a track shows in a frame: its hand's class, or `absent` when the hand is not in the frame. */
export type TrackClass = HandClass | 'absent';

/** Where a track is in the gesture (spec/README.md, "State machine"). */
export type Phase = 'idle' | 'open' | 'closed';

/** The numbers a hand's class comes from (spec/README.md, "Geometry"). */
export interface HandMeasures {
  /** `dist(P0, tip) / dist(P0, PIP)` for index, middle, ring and pinky. */
  finger_ratios: number[];
  /** How far the thumb tip crossed the palm: about 0 at the index MCP, 1 at the pinky MCP. */
  thumb_across: number;
  /** Distance from the thumb tip to the palm's center, in hand scales. */
  thumb_to_palm_center: number;
}

/** What the detector saw in the last frame for one track. For testing and calibration only. */
export interface TrackTrace {
  track_id: number;
  track_class: TrackClass;
  phase: Phase;
  /** Signals counted toward the `repetitions` preset; always 0 in `standard`. */
  count: number;
  /** null when the track has no hand in this frame. */
  measures: HandMeasures | null;
}
