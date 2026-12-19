// The gesture of one track (spec/README.md, "State machine").
// Diagram: docs/diagrams/detector/detector.html.
//
//   idle ──pose 1 held──▶ open ──pose 2 in time──▶ closed ──pose 2 held──▶ signal
//
// Each frame runs the phases in the spec's order (closed, open, idle), so a
// track can move to a later phase in the same frame.

import { PoseRuns } from './pose-runs.ts';
import { FIST_OVER_THUMB, PALM_THUMB_IN } from '../hand/poses.ts';
import { createTrackPreset, type TrackPreset } from './presets.ts';
import type { GestureRules, Phase, Preset, TrackClass } from '../types.ts';

export class SignalStateMachine {
  readonly #transitionMaxMs: number;
  readonly #runs: PoseRuns;
  readonly #preset: TrackPreset;

  #phase: Phase = 'idle';
  /** Time of the last pose 1 frame while open. */
  #openLast = 0;
  /** Whether the fist that closed the track already made a signal. */
  #signaled = false;

  constructor(rules: GestureRules, preset: Preset) {
    this.#transitionMaxMs = rules.timing.transition_max_ms;
    this.#runs = new PoseRuns(rules.timing);
    this.#preset = createTrackPreset(preset, rules.presets);
  }

  get phase(): Phase {
    return this.#phase;
  }

  /** Signals counted by the preset; always 0 in `standard`. */
  get count(): number {
    return this.#preset.count;
  }

  /** Applies one frame. Returns true when this frame confirms the signal. */
  step(t: number, trackClass: TrackClass): boolean {
    this.#runs.update(t, trackClass);

    let confirmed = false;
    if (this.#phase === 'closed') confirmed = this.#whenClosed(t);
    if (this.#phase === 'open') this.#whenOpen(t, trackClass);
    if (this.#phase === 'idle') this.#whenIdle();
    return confirmed;
  }

  /** Pose 2 started in time: wait for it to be held, then let the preset decide. */
  #whenClosed(t: number): boolean {
    if (this.#runs.endedNow(FIST_OVER_THUMB)) {
      this.#phase = 'idle';
      return false;
    }

    let confirmed = false;
    if (!this.#signaled && this.#runs.isHeld(FIST_OVER_THUMB)) {
      this.#signaled = true;
      const outcome = this.#preset.onSignal(t);
      confirmed = outcome.confirmed;
      if (!outcome.waitForFist) {
        this.#phase = 'idle';
        return confirmed;
      }
    }

    if (this.#signaled && this.#preset.fistConfirms(this.#runs.durationMs(FIST_OVER_THUMB))) {
      this.#phase = 'idle';
      return true;
    }
    return confirmed;
  }

  /** Pose 1 was held: the hand may close within `transition_max_ms`. */
  #whenOpen(t: number, trackClass: TrackClass): void {
    const inTime = t - this.#openLast <= this.#transitionMaxMs;

    if (trackClass === PALM_THUMB_IN) {
      this.#openLast = t;
    } else if (trackClass === FIST_OVER_THUMB) {
      this.#phase = inTime ? 'closed' : 'idle';
      this.#signaled = false;
    } else if (!inTime) {
      this.#phase = 'idle';
    }
  }

  /** Waiting for pose 1 to be held. */
  #whenIdle(): void {
    if (this.#runs.isHeld(PALM_THUMB_IN)) {
      this.#phase = 'open';
      this.#openLast = this.#runs.lastFrameMs(PALM_THUMB_IN);
    }
  }
}
