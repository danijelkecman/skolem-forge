import { readFile } from 'node:fs/promises';
import { renderTheorems } from './core/render.js';
import { synthesize } from './core/synthesize.js';
import { validateInput } from './core/validate.js';

async function main(): Promise<void> {
  const [path, ...extra] = process.argv.slice(2);
  if (!path || extra.length > 0) throw new Error('Expected exactly one JSON input file path.');
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Unable to read JSON input.');
  }
  const input = validateInput(raw);
  const result = synthesize(input);
  if (result.kind === 'failure') {
    console.error(`No witness found: ${result.reason}`);
    process.exitCode = 1;
    return;
  }
  const theorems = renderTheorems(input, result.candidate);
  console.log(theorems.original);
  console.log(theorems.skolemized);
  console.log(`Bounded verification: domain [${input.domain.min}, ${input.domain.max}]; checked ${result.checkedInputs} qualifying input(s).`);
}

main().catch((error: unknown) => {
  console.error(`Invalid input: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
