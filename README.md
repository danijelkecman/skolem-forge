# Skolem Function Synthesis

This example searches for a linear program `f(x) = a*x + b` that satisfies a structured form of:

`∀x [φ(x) → ∃y ψ(x, y)]`

When it finds one, it reports the corresponding bounded, tested form of:

`∃f ∀x [φ(x) → ψ(x, f(x))]`.

## Run

```sh
npm install
npm run build
node dist/cli.js tests/fixtures/success.json
```

Open `web/index.html` in a static server rooted at this directory after building to use the browser UI.

## Input

The CLI reads JSON with `domain.min`, `domain.max`, non-negative `coefficientBound` and `constantBound`, plus non-empty `precondition` and `postcondition` comparison arrays. Expressions use only integer `x`, `y`, and `constant` coefficients. Operators are `=`, `!=`, `<`, `<=`, `>`, and `>=`.

Example:

```json
{
  "domain": { "min": -1, "max": 1 },
  "coefficientBound": 1,
  "constantBound": 1,
  "precondition": [{ "left": { "x": 1 }, "op": ">=", "right": { "constant": 0 } }],
  "postcondition": [{ "left": { "y": 1 }, "op": "=", "right": { "x": 1, "constant": 1 } }]
}
```

## Important limitation

Verification is bounded to the configured finite domain and candidate grammar. A result is not a proof over all integers, and no result only means the configured search did not find a witness.

## Lean proof

`lean/SkolemForge.lean` proves the sound logical direction from a supplied witness function to the original existential statement, and includes `f(x) = x + 1`. It requires only Lean 4 and can be checked with:

```sh
lake env lean lean/SkolemForge.lean
```
