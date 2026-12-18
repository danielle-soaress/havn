// Runs every conformance case in spec/conformance/ against the current
// gesture-rules.json. A file that cannot be read or does not match the
// schema fails; none is skipped.

import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runEngine, type Confirmation } from '../src/index.ts';
import { conformanceDir, listCaseFiles, loadRules, readJson, validator, type ConformanceCase } from './spec.ts';

const HAND_BOX_TOLERANCE = 1e-9;

const rules = loadRules();
const checkRules = validator('gesture-rules.schema.json');
const checkCase = validator('conformance-case.schema.json');
const files = listCaseFiles();

describe('gesture-rules.json', () => {
  it('matches its schema', () => {
    expect(checkRules(rules)).toBeNull();
  });
});

describe('conformance', () => {
  it('finds the cases', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (file) => {
    const data = readJson(join(conformanceDir, file));
    expect(checkCase(data)).toBeNull();
    const c = data as ConformanceCase;
    expect(`${c.name}.json`).toBe(file.split('/').at(-1));

    const actual = runEngine(rules, c.preset, c.frame_size, c.frames);
    expectSameConfirmations(actual, c.expected);
  });
});

function expectSameConfirmations(actual: Confirmation[], expected: Confirmation[]): void {
  // t_ms, track_id and type exactly; hand_box within the tolerance.
  const head = (list: Confirmation[]) => list.map(({ type, t_ms, track_id }) => ({ type, t_ms, track_id }));
  expect(head(actual)).toEqual(head(expected));
  actual.forEach((a, i) => {
    const e = expected[i] as Confirmation;
    for (const k of ['x', 'y', 'w', 'h'] as const) {
      expect(Math.abs(a.hand_box[k] - e.hand_box[k]), `confirmation ${i}, hand_box.${k}`).toBeLessThanOrEqual(
        HAND_BOX_TOLERANCE,
      );
    }
  });
}
