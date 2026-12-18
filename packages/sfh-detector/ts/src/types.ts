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
      thumb_across_min: number;
      thumb_to_palm_center_max: number;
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

/** A MediaPipe landmark: `[x, y, z]` in normalized image coordinates. v0.1 ignores `z`. */
export type Landmark = readonly [x: number, y: number, z: number];

export interface Hand {
  /** The 21 landmarks of MediaPipe's hand model, in its order. */
  landmarks: readonly Landmark[];
  /** Ignored by v0.1. */
  world_landmarks?: readonly Landmark[];
  /** Ignored by v0.1. */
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
