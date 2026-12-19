// What turns signals into a confirmation (spec/README.md, "Presets").
// The admin picks one preset per organization (ADR-008).

import type { GestureRules, Preset } from '../types.ts';

export interface SignalOutcome {
  confirmed: boolean;
  /** The track stays closed after the signal, waiting for the fist to be held. */
  waitForFist: boolean;
}

/** One track's preset. It may keep state, such as a count of signals. */
export interface TrackPreset {
  /** Signals counted so far, for the trace. */
  readonly count: number;
  /** Called once per signal: pose 1 held, then pose 2 held. */
  onSignal(t: number): SignalOutcome;
  /** Called after a signal while the fist stays closed: does it confirm now? */
  fistConfirms(fistHeldMs: number): boolean;
}

export function createTrackPreset(preset: Preset, presets: GestureRules['presets']): TrackPreset {
  switch (preset) {
    case 'standard':
      return new StandardPreset(presets.standard);
    case 'repetitions':
      return new RepetitionsPreset(presets.repetitions);
  }
}

/** One signal, then the fist held for `fist_hold_ms`. The signal itself is not reported. */
class StandardPreset implements TrackPreset {
  readonly count = 0;
  readonly #fistHoldMs: number;

  constructor(rules: GestureRules['presets']['standard']) {
    this.#fistHoldMs = rules.fist_hold_ms;
  }

  onSignal(): SignalOutcome {
    return { confirmed: false, waitForFist: true };
  }

  fistConfirms(fistHeldMs: number): boolean {
    return fistHeldMs >= this.#fistHoldMs;
  }
}

/** The signal made `times` times, each within `max_gap_ms` of the one before. A held fist adds nothing. */
class RepetitionsPreset implements TrackPreset {
  readonly #times: number;
  readonly #maxGapMs: number;
  #count = 0;
  #lastSignal = 0;

  constructor(rules: GestureRules['presets']['repetitions']) {
    this.#times = rules.times;
    this.#maxGapMs = rules.max_gap_ms;
  }

  get count(): number {
    return this.#count;
  }

  onSignal(t: number): SignalOutcome {
    if (this.#count > 0 && t - this.#lastSignal > this.#maxGapMs) this.#count = 0;
    this.#count += 1;
    this.#lastSignal = t;

    const confirmed = this.#count >= this.#times;
    if (confirmed) this.#count = 0;
    return { confirmed, waitForFist: false };
  }

  fistConfirms(): boolean {
    return false;
  }
}
