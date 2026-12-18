// Loads the shared spec files in place (spec/README.md: "One copy").

import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import type { Confirmation, Frame, FrameSize, GestureRules, Preset } from '../src/index.ts';

export const specDir = join(import.meta.dirname, '..', '..', 'spec');
export const conformanceDir = join(specDir, 'conformance');

export interface ConformanceCase {
  name: string;
  description: string;
  source: 'synthetic' | 'recorded';
  preset: Preset;
  frame_size: FrameSize;
  frames: Frame[];
  expected: Confirmation[];
}

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

const ajv = new Ajv2020({ allErrors: true });

export function validator(schemaFile: string) {
  const validate = ajv.compile(readJson(join(specDir, schemaFile)) as object);
  return (data: unknown): string | null =>
    validate(data) ? null : ajv.errorsText(validate.errors, { separator: '\n' });
}

export function loadRules(): GestureRules {
  return readJson(join(specDir, 'gesture-rules.json')) as GestureRules;
}

/** Every `*.json` file under `spec/conformance/`, as paths relative to it. */
export function listCaseFiles(): string[] {
  return readdirSync(conformanceDir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.json'))
    .map((f) => relative(conformanceDir, join(conformanceDir, f)).replaceAll('\\', '/'))
    .sort();
}
