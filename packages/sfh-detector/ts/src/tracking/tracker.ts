// Follows each hand across frames (spec/README.md, "Tracking").
// MediaPipe gives a hand no lasting id, so the tracker matches hands by how
// far the wrist moved. It knows nothing about gestures: each track carries a
// `state` made by the caller.

import { dist, type Coord } from '../hand/geometry.ts';
import type { GestureRules } from '../types.ts';

/** What the tracker needs from a hand. */
export interface PlacedHand {
  wrist: Coord;
  scale: number;
}

export interface Track<S> {
  readonly id: number;
  /** Wrist and hand scale of the last frame the track was matched in. */
  wrist: Coord;
  scale: number;
  lastSeen: number;
  readonly state: S;
}

/** A live track in this frame, with its hand, or null when it is absent. */
export interface TrackInFrame<S, H> {
  track: Track<S>;
  hand: H | null;
}

export class Tracker<S> {
  readonly #rules: GestureRules['tracking'];
  readonly #createState: () => S;
  #tracks: Track<S>[] = [];
  #nextId = 0;

  constructor(rules: GestureRules['tracking'], createState: () => S) {
    this.#rules = rules;
    this.#createState = createState;
  }

  /** Matches this frame's hands to the tracks. Returns every live track, in ascending id. */
  update<H extends PlacedHand>(t: number, hands: readonly H[]): TrackInFrame<S, H>[] {
    this.#dropLost(t);
    const handOf = this.#match(hands);
    this.#startNewTracks(t, hands, handOf);

    return this.#tracks.map((track) => {
      const i = handOf.get(track);
      const hand = i === undefined ? null : (hands[i] as H);
      if (hand) {
        track.wrist = hand.wrist;
        track.scale = hand.scale;
        track.lastSeen = t;
      }
      return { track, hand };
    });
  }

  /** Step 1: a track not seen for too long is gone, with its state. */
  #dropLost(t: number): void {
    this.#tracks = this.#tracks.filter((track) => t - track.lastSeen <= this.#rules.track_lost_after_ms);
  }

  /** Steps 2–3: pairs close enough, matched greedily by shift, then track id, then hand position. */
  #match(hands: readonly PlacedHand[]): Map<Track<S>, number> {
    const pairs: { track: Track<S>; handIndex: number; shift: number }[] = [];
    for (const track of this.#tracks) {
      hands.forEach((hand, handIndex) => {
        const shift = dist(track.wrist, hand.wrist) / track.scale;
        if (shift <= this.#rules.match_max_wrist_shift) pairs.push({ track, handIndex, shift });
      });
    }
    pairs.sort((a, b) => a.shift - b.shift || a.track.id - b.track.id || a.handIndex - b.handIndex);

    const handOf = new Map<Track<S>, number>();
    const taken = new Set<number>();
    for (const { track, handIndex } of pairs) {
      if (handOf.has(track) || taken.has(handIndex)) continue;
      handOf.set(track, handIndex);
      taken.add(handIndex);
    }
    return handOf;
  }

  /** Step 4: each hand left free starts a new track, in the order of `hands`. Ids are never reused. */
  #startNewTracks(t: number, hands: readonly PlacedHand[], handOf: Map<Track<S>, number>): void {
    const taken = new Set(handOf.values());
    hands.forEach((hand, handIndex) => {
      if (taken.has(handIndex)) return;
      const track: Track<S> = {
        id: this.#nextId++,
        wrist: hand.wrist,
        scale: hand.scale,
        lastSeen: t,
        state: this.#createState(),
      };
      this.#tracks.push(track);
      handOf.set(track, handIndex);
    });
  }
}
