import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInput } from '../src/core/validate.js';
import { evaluateExpression, satisfies } from '../src/core/evaluate.js';
import { synthesize } from '../src/core/synthesize.js';
import { renderTheorems } from '../src/core/render.js';
import { renderResult } from '../web/app.js';

test('accepts a bounded linear synthesis input', () => {
  assert.deepEqual(
    validateInput({
      domain: { min: -2, max: 2 },
      coefficientBound: 2,
      constantBound: 2,
      precondition: [
        { left: { x: 1, constant: 0 }, op: '>=', right: { constant: 0 } },
      ],
      postcondition: [
        { left: { y: 1 }, op: '=', right: { x: 1, constant: 1 } },
      ],
    }).domain,
    { min: -2, max: 2 },
  );
});

test('evaluates and conjoins linear comparisons', () => {
  assert.equal(evaluateExpression({ x: 2, y: -1, constant: 3 }, 4, 5), 6);
  assert.equal(
    satisfies(
      [
        { left: { y: 1 }, op: '=', right: { x: 1, constant: 1 } },
        { left: { x: 1 }, op: '>=', right: { constant: 0 } },
      ],
      2,
      3,
    ),
    true,
  );
});

test('rejects non-integer coefficients and reversed domains', () => {
  assert.throws(() => validateInput({ domain: { min: 2, max: -2 } }), /domain/);
  assert.throws(
    () => validateInput({ domain: { min: 0, max: 1 }, coefficientBound: 1.5 }),
    /integer/,
  );
});

const successorInput = {
  domain: { min: -1, max: 1 },
  coefficientBound: 1,
  constantBound: 1,
  precondition: [{ left: { x: 1 }, op: '>=' as const, right: { constant: 0 } }],
  postcondition: [{ left: { y: 1 }, op: '=' as const, right: { x: 1, constant: 1 } }],
};

test('finds f(x) = x + 1 for y = x + 1', () => {
  assert.deepEqual(synthesize(successorInput), {
    kind: 'success',
    candidate: { coefficient: 1, constant: 1 },
    checkedInputs: 2,
  });
});

test('reports no candidate when its grammar bound cannot express the witness', () => {
  const result = synthesize({ ...successorInput, constantBound: 0 });
  assert.equal(result.kind, 'failure');
  if (result.kind === 'failure') assert.match(result.reason, /No candidate/);
});

test('renders the original and Skolemized theorem', () => {
  assert.deepEqual(renderTheorems(successorInput, { coefficient: 1, constant: 1 }), {
    original: '∀x [x ≥ 0 → ∃y y = x + 1]',
    skolemized: '∃f ∀x [x ≥ 0 → f(x) = x + 1], where f(x) = x + 1',
  });
});

test('formats a failure with the bounded-search caveat', () => {
  assert.match(
    renderResult({ kind: 'failure', reason: 'No candidate in the configured linear grammar and bounds satisfies the tested domain.' }),
    /not a proof over all integers/,
  );
});
