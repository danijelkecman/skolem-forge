import type { Candidate, Comparison, LinearExpression, SynthesisInput } from './types.js';

function numberTerm(value: number, variable: string): string {
  if (value === 1) return variable;
  if (value === -1) return `-${variable}`;
  return `${value}*${variable}`;
}

function expression(expression: LinearExpression, outputVariable = 'y'): string {
  const terms: string[] = [];
  if (expression.x) terms.push(numberTerm(expression.x, 'x'));
  if (expression.y) terms.push(numberTerm(expression.y, outputVariable));
  if (expression.constant || terms.length === 0) terms.push(String(expression.constant ?? 0));
  return terms.reduce((result, term) => result === '' ? term : term.startsWith('-') ? `${result} - ${term.slice(1)}` : `${result} + ${term}`, '');
}

function operator(op: Comparison['op']): string {
  return op === '>=' ? '≥' : op === '<=' ? '≤' : op;
}

function constraint(comparisons: Comparison[], outputVariable?: string): string {
  return comparisons.map(({ left, op, right }) => `${expression(left, outputVariable)} ${operator(op)} ${expression(right, outputVariable)}`).join(' ∧ ');
}

export function formatCandidate({ coefficient, constant }: Candidate): string {
  if (coefficient === 0) return String(constant);
  const base = numberTerm(coefficient, 'x');
  if (constant === 0) return base;
  return constant > 0 ? `${base} + ${constant}` : `${base} - ${Math.abs(constant)}`;
}

export function renderTheorems(input: SynthesisInput, candidate: Candidate): { original: string; skolemized: string } {
  const precondition = constraint(input.precondition);
  const postcondition = constraint(input.postcondition);
  const functionPostcondition = constraint(input.postcondition, 'f(x)');
  const functionText = formatCandidate(candidate);
  return {
    original: `∀x [${precondition} → ∃y ${postcondition}]`,
    skolemized: `∃f ∀x [${precondition} → ${functionPostcondition}], where f(x) = ${functionText}`,
  };
}
