import { satisfies } from './evaluate.js';
import type { Candidate, SynthesisInput, SynthesisResult } from './types.js';

export function synthesize(input: SynthesisInput): SynthesisResult {
  for (let coefficient = -input.coefficientBound; coefficient <= input.coefficientBound; coefficient += 1) {
    for (let constant = -input.constantBound; constant <= input.constantBound; constant += 1) {
      const candidate: Candidate = { coefficient, constant };
      let checkedInputs = 0;
      let valid = true;
      for (let x = input.domain.min; x <= input.domain.max; x += 1) {
        if (!satisfies(input.precondition, x, 0)) continue;
        checkedInputs += 1;
        const y = coefficient * x + constant;
        if (!satisfies(input.postcondition, x, y)) {
          valid = false;
          break;
        }
      }
      if (valid) return { kind: 'success', candidate, checkedInputs };
    }
  }
  return {
    kind: 'failure',
    reason: 'No candidate in the configured linear grammar and bounds satisfies the tested domain.',
  };
}
