import type {
  Comparison,
  ComparisonOperator,
  Constraint,
  LinearExpression,
  SynthesisInput,
} from './types.js';

const operators = new Set<ComparisonOperator>(['=', '!=', '<', '<=', '>', '>=']);

function record(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value as Record<string, unknown>;
}

function integer(value: unknown, label: string): number {
  if (!Number.isInteger(value)) throw new Error(`${label} must be an integer.`);
  return value as number;
}

function expression(value: unknown, label: string, allowY: boolean): LinearExpression {
  const source = record(value, label);
  const keys = Object.keys(source);
  if (keys.some((key) => !['x', 'y', 'constant'].includes(key))) {
    throw new Error(`${label} contains an unsupported variable.`);
  }
  if (!allowY && 'y' in source) throw new Error(`${label} cannot reference y.`);
  const result: LinearExpression = {};
  for (const key of keys as Array<keyof LinearExpression>) result[key] = integer(source[key], `${label}.${key}`);
  return result;
}

function constraint(value: unknown, label: string, allowY: boolean): Constraint {
  if (!Array.isArray(value) || value.length === 0) throw new Error(`${label} must be a non-empty array.`);
  return value.map((item, index) => {
    const comparison = record(item, `${label}[${index}]`);
    if (!operators.has(comparison.op as ComparisonOperator)) throw new Error(`${label}[${index}].op is invalid.`);
    return {
      left: expression(comparison.left, `${label}[${index}].left`, allowY),
      op: comparison.op as ComparisonOperator,
      right: expression(comparison.right, `${label}[${index}].right`, allowY),
    } satisfies Comparison;
  });
}

export function validateInput(value: unknown): SynthesisInput {
  const source = record(value, 'input');
  const domain = record(source.domain, 'domain');
  const min = integer(domain.min, 'domain.min');
  const max = integer(domain.max, 'domain.max');
  if (min > max) throw new Error('domain.min must not exceed domain.max.');
  const coefficientBound = integer(source.coefficientBound, 'coefficientBound');
  const constantBound = integer(source.constantBound, 'constantBound');
  if (coefficientBound < 0 || constantBound < 0) throw new Error('bounds must be non-negative integers.');
  return {
    domain: { min, max },
    coefficientBound,
    constantBound,
    precondition: constraint(source.precondition, 'precondition', false),
    postcondition: constraint(source.postcondition, 'postcondition', true),
  };
}
