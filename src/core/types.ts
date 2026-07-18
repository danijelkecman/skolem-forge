export type LinearExpression = {
  x?: number;
  y?: number;
  constant?: number;
};

export type ComparisonOperator = '=' | '!=' | '<' | '<=' | '>' | '>=';

export type Comparison = {
  left: LinearExpression;
  op: ComparisonOperator;
  right: LinearExpression;
};

export type Constraint = Comparison[];

export type SynthesisInput = {
  domain: { min: number; max: number };
  coefficientBound: number;
  constantBound: number;
  precondition: Constraint;
  postcondition: Constraint;
};

export type Candidate = { coefficient: number; constant: number };

export type SynthesisSuccess = {
  kind: 'success';
  candidate: Candidate;
  checkedInputs: number;
};

export type SynthesisFailure = {
  kind: 'failure';
  reason: string;
  counterexample?: { x: number; candidate: Candidate };
};

export type SynthesisResult = SynthesisSuccess | SynthesisFailure;
