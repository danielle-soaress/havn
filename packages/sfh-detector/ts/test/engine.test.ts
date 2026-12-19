import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Engine, runEngine, type Frame, type Landmark, type TrackTrace } from '../src/index.ts';
import { conformanceDir, loadRules, readJson, type ConformanceCase } from './spec.ts';

const rules = loadRules();
const size = { width: 1280, height: 720 };

function load(name: string): ConformanceCase {
  return readJson(join(conformanceDir, 'synthetic', `${name}.json`)) as ConformanceCase;
}

const hand = (n = 21) => ({ landmarks: Array.from({ length: n }, (): Landmark => [0.5, 0.5, 0]) });

describe('Engine', () => {
  it('gives the same confirmations pushed frame by frame as run over the list', () => {
    const c = load('repetitions-confirmed');
    const engine = new Engine(rules, c.preset, c.frame_size);
    const streamed = c.frames.flatMap((f) => engine.push(f));
    expect(streamed).toEqual(runEngine(rules, c.preset, c.frame_size, c.frames));
    expect(streamed).toHaveLength(1);
  });

  it('starts track ids at 0 in each new engine', () => {
    const c = load('standard-confirmed');
    const first = runEngine(rules, c.preset, c.frame_size, c.frames);
    const second = runEngine(rules, c.preset, c.frame_size, c.frames);
    expect(second).toEqual(first);
    expect(first[0]?.track_id).toBe(0);
  });

  it('rejects times that do not increase, and keeps working after', () => {
    const engine = new Engine(rules, 'standard', size);
    engine.push({ t_ms: 100, hands: [] });
    expect(() => engine.push({ t_ms: 100, hands: [] })).toThrow(/strictly increasing/);
    expect(() => engine.push({ t_ms: 50, hands: [] })).toThrow(/strictly increasing/);
    expect(() => engine.push({ t_ms: 133, hands: [] })).not.toThrow();
  });

  it('rejects times that are not non-negative integers', () => {
    const engine = new Engine(rules, 'standard', size);
    expect(() => engine.push({ t_ms: 1.5, hands: [] })).toThrow(/integer/);
    expect(() => engine.push({ t_ms: -1, hands: [] })).toThrow(/integer/);
  });

  it('rejects a hand without 21 landmarks', () => {
    const engine = new Engine(rules, 'standard', size);
    expect(() => engine.push({ t_ms: 0, hands: [hand(20)] })).toThrow(/20 landmarks/);
  });

  it('rejects a landmark that is not a finite number', () => {
    const engine = new Engine(rules, 'standard', size);
    const bad = hand();
    bad.landmarks[3] = [Number.NaN, 0.5, 0];
    expect(() => engine.push({ t_ms: 0, hands: [bad] })).toThrow(/finite/);
  });

  it('leaves the engine unchanged when a frame is rejected', () => {
    const c = load('standard-confirmed');
    const engine = new Engine(rules, c.preset, c.frame_size);
    const out = [];
    for (const [i, f] of c.frames.entries()) {
      if (i === 10) {
        const broken: Frame = { t_ms: f.t_ms, hands: [...f.hands, hand(5)] };
        expect(() => engine.push(broken)).toThrow();
      }
      out.push(...engine.push(f));
    }
    expect(out).toEqual(c.expected.map((e) => ({ ...e, hand_box: expect.any(Object) })));
  });

  it('rejects an unknown preset and a bad frame size', () => {
    expect(() => new Engine(rules, 'other' as 'standard', size)).toThrow(/preset/);
    expect(() => new Engine(rules, 'standard', { width: 0, height: 720 })).toThrow(/frame_size/);
  });
});

describe('Engine.trace', () => {
  /** Runs a case and returns, frame by frame, the trace of the first track. */
  function traceOf(name: string): (TrackTrace | undefined)[] {
    const c = load(name);
    const engine = new Engine(rules, c.preset, c.frame_size);
    return c.frames.map((f) => {
      engine.push(f);
      return engine.trace()[0];
    });
  }

  it('is empty before the first frame', () => {
    expect(new Engine(rules, 'standard', size).trace()).toEqual([]);
  });

  it('follows the phases of a standard confirmation', () => {
    const phases = traceOf('standard-confirmed').map((t) => t?.phase);
    const changes = phases.filter((p, i) => p !== phases[i - 1]);
    expect(changes).toEqual(['idle', 'open', 'closed', 'idle']);
  });

  it('gives the class and measures of a present hand, and none for an absent one', () => {
    const trace = traceOf('standard-dropout-tolerated');
    const present = trace.find((t) => t?.track_class === 'palm_thumb_in');
    expect(present?.measures?.finger_ratios).toHaveLength(4);
    expect(present?.measures?.thumb_across).toBeGreaterThan(rules.poses.palm_thumb_in.thumb_across_min);

    const absent = trace.find((t) => t?.track_class === 'absent');
    expect(absent).toBeDefined();
    expect(absent?.measures).toBeNull();
  });

  it('counts repetitions up to the confirmation, then starts over', () => {
    const counts = traceOf('repetitions-confirmed').map((t) => t?.count);
    const changes = counts.filter((n, i) => n !== counts[i - 1]);
    expect(changes).toEqual([0, 1, 2, 0]);
  });
});
