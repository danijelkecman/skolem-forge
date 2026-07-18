import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('prints a synthesized witness from JSON input', () => {
  const run = spawnSync('node', ['dist/cli.js', 'tests/fixtures/success.json'], { encoding: 'utf8' });
  assert.equal(run.status, 0);
  assert.match(run.stdout, /f\(x\) = x \+ 1/);
  assert.match(run.stdout, /Bounded verification/);
});

test('rejects malformed JSON input', () => {
  const run = spawnSync('node', ['dist/cli.js', 'tests/fixtures/invalid.json'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Invalid input/);
});
