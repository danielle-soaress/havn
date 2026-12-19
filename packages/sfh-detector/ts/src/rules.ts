// The rules of spec/, so apps get them from the package instead of a path
// into it. There is still one copy: spec/gesture-rules.json.

import rules from '../../spec/gesture-rules.json' with { type: 'json' };
import type { GestureRules } from './types.ts';

export const gestureRules: GestureRules = rules;
