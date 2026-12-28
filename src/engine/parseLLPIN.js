import { ERROR } from './errorCodes.js';
import { createResult } from './result.js';
import { swapLookAlikes } from './suggest.js';
import { cleanText } from './cleanLine.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function findProblem(text) {
  const odd = [...text].find((c) => !/[A-Z0-9]/.test(c));
  if (odd) return { code: ERROR.CHARACTERS, message: `“${odd}” is not allowed. An LLPIN has 3 letters and 4 digits, like AAA-1234.` };
  if (text.length === 7) {
    const i = [...text].findIndex((c, at) => (at < 3 ? !/[A-Z]/.test(c) : !/\d/.test(c)));
    if (i === -1) return null;
    const found = /\d/.test(text[i]) ? `the digit ${text[i]}` : `the letter ${text[i]}`;
    return {
      code: ERROR.LLPIN,
      message: `Character ${i + 1} is ${found}, but it should be a ${i < 3 ? 'letter' : 'digit'}. An LLPIN has 3 letters, then 4 digits, like AAA-1234.`,
    };
  }
  const split = text.match(/^([A-Z]*)(\d*)$/);
  if (!split) return { code: ERROR.LLPIN, message: 'An LLPIN has 3 letters first, then 4 digits, like AAA-1234. Here they are mixed.' };
  const [, letters, digits] = split;
  const wrong = [];
  if (letters.length !== 3) wrong.push(`${plural(letters.length, 'letter')} instead of 3`);
  if (digits.length !== 4) wrong.push(`${plural(digits.length, 'digit')} instead of 4`);
  return { code: ERROR.LLPIN, message: `This has ${wrong.join(' and ')}. An LLPIN looks like AAA-1234.` };
}

/**
 * Reads one LLPIN: three letters, then four digits. It is only a serial
 * number, so state, year and type stay null even when it is valid.
 */
export function parseLLPIN(rawInput) {
  const cleaned = cleanText(rawInput);
  const text = cleaned.replace(/[\s\-/_.]/g, '');
  const problem = findProblem(text);
  const isValid = !problem;
  const normalizedInput = isValid ? `${text.slice(0, 3)}-${text.slice(3)}` : cleaned;

  let suggestion = null;
  if (!isValid) {
    const swapped = swapLookAlikes(text, 'AAA9999');
    if (swapped) suggestion = `${swapped.slice(0, 3)}-${swapped.slice(3)}`;
  }

  return createResult({
    input: rawInput,
    normalizedInput,
    identifierType: 'LLPIN',
    entityType: 'LLP',
    isValid,
    parts: isValid
      ? [{ key: 'serial', label: 'Serial number', text: normalizedInput, meaning: 'Given by MCA when the LLP was registered', problem: null, ok: true }]
      : [],
    errors: problem ? [problem.message] : [],
    errorCodes: problem ? [problem.code] : [],
    notes: isValid && cleaned !== normalizedInput ? [`Usually written with a hyphen: ${normalizedInput}.`] : [],
    suggestion,
  });
}
