import { renderTheorems } from '../src/core/render.js';
import { synthesize } from '../src/core/synthesize.js';
import { validateInput } from '../src/core/validate.js';
import type { SynthesisResult } from '../src/core/types.js';

const caveat = 'This is bounded verification over the displayed finite domain, not a proof over all integers.';

export function renderResult(result: SynthesisResult, theoremText = ''): string {
  return result.kind === 'success'
    ? `${theoremText}\n\nSynthesized witness: f(x) = ${result.candidate.coefficient}*x + ${result.candidate.constant}\nChecked ${result.checkedInputs} qualifying input(s).\n${caveat}`
    : `No witness found: ${result.reason}\n${caveat}`;
}

if (typeof document !== 'undefined') {
  const form = document.querySelector<HTMLFormElement>('#synthesis-form');
  const resultElement = document.querySelector<HTMLPreElement>('#result');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const data = new FormData(form);
      const input = validateInput({
        domain: { min: Number(data.get('min')), max: Number(data.get('max')) },
        coefficientBound: Number(data.get('coefficientBound')),
        constantBound: Number(data.get('constantBound')),
        precondition: JSON.parse(String(data.get('precondition'))),
        postcondition: JSON.parse(String(data.get('postcondition'))),
      });
      const result = synthesize(input);
      const theoremText = result.kind === 'success' ? Object.values(renderTheorems(input, result.candidate)).join('\n') : '';
      if (resultElement) resultElement.textContent = renderResult(result, theoremText);
    } catch (error) {
      if (resultElement) resultElement.textContent = `Invalid input: ${error instanceof Error ? error.message : String(error)}\n${caveat}`;
    }
  });
}
