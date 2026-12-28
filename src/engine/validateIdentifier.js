import { cleanText } from './cleanLine.js';
import { ERROR } from './errorCodes.js';
import { createResult } from './result.js';
import { parseCIN } from './parseCIN.js';
import { parseLLPIN } from './parseLLPIN.js';

/** Other Indian ID numbers that end up in the same spreadsheets. */
const OTHER_NUMBERS = [
  { pattern: /^F\d{5}$/, message: 'This looks like an FCRN, the number of a foreign company with an office in India. It is not a CIN or LLPIN.' },
  { pattern: /^\d{8}$/, message: 'This looks like a DIN, the number of a director. It is not a CIN or LLPIN.' },
  { pattern: /^[A-Z]{5}\d{4}[A-Z]$/, message: 'This looks like a PAN, a tax number. It is not a CIN or LLPIN.' },
  { pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]{3}$/, message: 'This looks like a GSTIN, a GST number. It is not a CIN or LLPIN.' },
];

const unrecognised = (input, text, code, message) =>
  createResult({ input, normalizedInput: text, errors: [message], errorCodes: [code] });

/** Decides what kind of number this is, then hands it to the right parser. */
export function validateIdentifier(rawInput, options) {
  const text = cleanText(rawInput);
  const compact = text.replace(/[\s\-/_.]/g, '');

  const other = OTHER_NUMBERS.find((o) => o.pattern.test(compact));
  if (other) return unrecognised(rawInput, text, ERROR.OTHER_NUMBER, other.message);

  const hasDigit = /\d/.test(compact);
  const hasLetter = /[A-Z]/.test(compact);

  if (!hasDigit) {
    return unrecognised(rawInput, text, ERROR.UNRECOGNISED, 'No number found here. A CIN looks like L17110MH1973PLC019786 and an LLPIN like AAA-1234.');
  }
  if (!hasLetter) {
    return unrecognised(rawInput, text, ERROR.UNRECOGNISED, 'This has digits only. A CIN and an LLPIN both have letters too.');
  }
  if (compact.length >= 14 && compact.length <= 30) return parseCIN(rawInput, options);
  if (compact.length >= 5 && compact.length <= 9) return parseLLPIN(rawInput);
  return unrecognised(
    rawInput,
    text,
    ERROR.UNRECOGNISED,
    `This has ${compact.length} characters. A CIN has 21 and an LLPIN has 7.`,
  );
}
