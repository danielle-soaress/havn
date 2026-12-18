// How long a track has kept each pose (spec/README.md, "Pose runs").
// A run is a stretch of frames in one pose that may skip a few frames.

import { FIST_OVER_THUMB, PALM_THUMB_IN, type Pose } from '../hand/poses.ts';
import type { GestureRules, HandClass } from '../types.ts';

/** What a track shows in a frame: its hand's class, or `absent` when the hand is not in the frame. */
export type TrackClass = HandClass | 'absent';

interface Run {
  start: number;
  last: number;
}

export class PoseRuns {
  readonly #timing: GestureRules['timing'];
  #runs: Record<Pose, Run | null> = { palm_thumb_in: null, fist_over_thumb: null };
  #endedNow: Record<Pose, boolean> = { palm_thumb_in: false, fist_over_thumb: false };

  constructor(timing: GestureRules['timing']) {
    this.#timing = timing;
  }

  /** Updates both runs with this frame. */
  update(t: number, trackClass: TrackClass): void {
    this.#endedNow[PALM_THUMB_IN] = this.#updateRun(PALM_THUMB_IN, t, trackClass);
    this.#endedNow[FIST_OVER_THUMB] = this.#updateRun(FIST_OVER_THUMB, t, trackClass);
  }

  /** Whether the pose's run, as it was before this frame, ended in this frame. */
  endedNow(pose: Pose): boolean {
    return this.#endedNow[pose];
  }

  /** How long the current run has lasted, from its first frame to its last; 0 with no run. */
  durationMs(pose: Pose): number {
    const run = this.#runs[pose];
    return run ? run.last - run.start : 0;
  }

  /** Whether there is a run and it lasted at least `pose_min_hold_ms`. */
  isHeld(pose: Pose): boolean {
    return this.#runs[pose] !== null && this.durationMs(pose) >= this.#timing.pose_min_hold_ms;
  }

  /** Time of the current run's last frame. Only call it when there is a run. */
  lastFrameMs(pose: Pose): number {
    const run = this.#runs[pose];
    if (!run) throw new Error(`no ${pose} run`);
    return run.last;
  }

  /**
   * Applies one frame to one pose's run. Returns true when the run that was
   * there before ended, including when a frame in the pose came too late and
   * started a new run.
   */
  #updateRun(pose: Pose, t: number, trackClass: TrackClass): boolean {
    const run = this.#runs[pose];
    const tooLate = run !== null && t - run.last > this.#timing.dropout_tolerance_ms;

    // A frame in the pose continues the run, or starts a new one.
    if (trackClass === pose) {
      if (run !== null && !tooLate) {
        run.last = t;
        return false;
      }
      this.#runs[pose] = { start: t, last: t };
      return run !== null;
    }

    // The other pose ends the run at once; none or absent only after the tolerance.
    const otherPose = trackClass !== 'none' && trackClass !== 'absent';
    if (run !== null && (otherPose || tooLate)) {
      this.#runs[pose] = null;
      return true;
    }
    return false;
  }
}
