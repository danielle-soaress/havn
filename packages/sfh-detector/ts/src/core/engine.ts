// The detector's entry point: landmarks of each frame in, confirmations out.
// Each frame goes through four steps:
//
//   check the frame → read each hand → match hands to tracks → step each track's gesture
//
// The engine reads the time only from each frame's t_ms, never from a clock.

import { handBox } from '../hand/geometry.ts';
import { readHand, type MeasuredHand } from '../hand/poses.ts';
import { SignalStateMachine } from '../gesture/state-machine.ts';
import { Tracker } from '../tracking/tracker.ts';
import type { Confirmation, Frame, FrameSize, GestureRules, Preset } from '../types.ts';
import { checkFrame, checkOptions } from './validation.ts';

export class Engine {
  readonly #rules: GestureRules;
  readonly #frameSize: FrameSize;
  readonly #tracker: Tracker<SignalStateMachine>;
  #lastT: number | null = null;

  constructor(rules: GestureRules, preset: Preset, frameSize: FrameSize) {
    checkOptions(preset, frameSize);
    this.#rules = rules;
    this.#frameSize = { width: frameSize.width, height: frameSize.height };
    this.#tracker = new Tracker(rules.tracking, () => new SignalStateMachine(rules, preset));
  }

  /** Processes one frame. Throws, leaving the engine unchanged, when the frame is invalid. */
  push(frame: Frame): Confirmation[] {
    checkFrame(frame, this.#lastT);
    const t = frame.t_ms;
    this.#lastT = t;

    const hands = frame.hands
      .map((hand) => readHand(hand, this.#frameSize, this.#rules))
      .filter((hand): hand is MeasuredHand => hand !== null);

    const confirmations: Confirmation[] = [];
    for (const { track, hand } of this.#tracker.update(t, hands)) {
      const confirmed = track.state.step(t, hand ? hand.handClass : 'absent');
      if (!confirmed) continue;
      // A confirmation only happens on a pose 2 frame, so the hand is there.
      if (!hand) throw new Error('internal: confirmation on a frame without the hand');
      confirmations.push({
        type: 'signal_confirmed',
        t_ms: t,
        track_id: track.id,
        hand_box: handBox(hand.hand.landmarks),
      });
    }
    return confirmations;
  }
}

/** `engine(rules, preset, frame_size, frames) -> confirmations`: the engine run over a list. */
export function runEngine(
  rules: GestureRules,
  preset: Preset,
  frameSize: FrameSize,
  frames: Iterable<Frame>,
): Confirmation[] {
  const engine = new Engine(rules, preset, frameSize);
  const confirmations: Confirmation[] = [];
  for (const frame of frames) confirmations.push(...engine.push(frame));
  return confirmations;
}
