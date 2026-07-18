import type { ComparisonOperator, Constraint, LinearExpression } from './types.js';

export function evaluateExpression(expression: LinearExpression, x: number, y: number): number {
  return (expression.x ?? 0) * x + (expression.y ?? 0) * y + (expression.constant ?? 0);
}

function compare(left: number, operator: ComparisonOperator, right: number): boolean {
  switch (operator) {
    case '=': return left === right;
    case '!=': return left !== right;
    case '<': return left < right;
    case '<=': return left <= right;
    case '>': return left > right;
    case '>=': return left >= right;
  }
}

export function satisfies(constraint: Constraint, x: number, y: number): boolean {
  return constraint.every(({ left, op, right }) =>
    compare(evaluateExpression(left, x, y), op, evaluateExpression(right, x, y)),
  );
}
