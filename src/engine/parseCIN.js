import { STATE_CODES, STATE_CODE_HINTS } from '../data/stateCodes.js';
import { COMPANY_TYPES } from '../data/companyTypes.js';
import { ERROR } from './errorCodes.js';
import { createResult } from './result.js';
import { swapLookAlikes } from './suggest.js';
import { cleanText } from './cleanLine.js';

export const CIN_LENGTH = 21;
const CIN_SHAPE = 'A99999AA9999AAA999999';

/** The six parts, in order. Positions shown to people start at 1. */
export const CIN_PARTS = [
  { key: 'listing', label: 'Listing letter', length: 1, kind: 'letter' },
  { key: 'industry', label: 'Industry code', length: 5, kind: 'digit' },
  { key: 'state', label: 'State', length: 2, kind: 'letter' },
  { key: 'year', label: 'Year', length: 4, kind: 'digit' },
  { key: 'type', label: 'Company type', length: 3, kind: 'letter' },
  { key: 'registration', label: 'Registration number', length: 6, kind: 'digit' },
];

/**
 * The first Indian law for registering companies dates from 1850, and the
 * oldest year we found on the register is 1857. This is our limit, not MCA's.
 */
const EARLIEST_YEAR = 1850;
const OPC_FROM = 2013;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const fitsShape = (text) => /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(text);

/** Labels each piece of text with the CIN part it belongs to. */
function labelPieces(texts) {
  let at = 0;
  return CIN_PARTS.map((part, i) => {
    const piece = { ...part, text: texts[i], from: at + 1 };
    at += texts[i].length;
    return piece;
  });
}

function splitByPosition(text) {
  let at = 0;
  return labelPieces(CIN_PARTS.map(({ length }) => text.slice(at, (at += length))));
}

function splitByPattern(text) {
  const match = text.match(/^([A-Z]?)(\d+)([A-Z]+)(\d+)([A-Z]+)(\d*)$/);
  return match ? labelPieces(match.slice(1)) : null;
}

/**
 * Cuts the number into its six parts.
 *
 * With 21 characters the positions are fixed. With any other length we follow
 * the switches between letters and digits, which still shows the part that is
 * short or long. We also do that when 21 characters do not line up (one missing
 * here, one extra there), unless a swapped look-alike such as O for 0 explains it.
 * Returns null when the number cannot be cut up sensibly.
 */
function splitParts(text) {
  if (text.length !== CIN_LENGTH) return splitByPattern(text);
  if (fitsShape(text) || swapLookAlikes(text, CIN_SHAPE)) return splitByPosition(text);
  return splitByPattern(text) ?? splitByPosition(text);
}

const place = (part) =>
  part.length === 1 ? `character ${part.from}` : `characters ${part.from} to ${part.from + part.length - 1}`;

/** Letters from other alphabets can look exactly like English ones, so say so. */
const describeOddCharacter = (char) =>
  /\p{L}|\p{N}/u.test(char) ? `“${char}” from another alphabet, not an English letter` : `“${char}”`;

/** Checks that a part has the right number and kind of characters. */
function checkShape(part, code) {
  const { label, text, length, kind } = part;
  if (text.length !== length) {
    if (!text.length) return { code: ERROR.LENGTH, message: `${label} is missing. It should be ${plural(length, kind)}.` };
    return { code: ERROR.LENGTH, message: `${label} “${text}” has ${plural(text.length, kind)}. It needs ${length}.` };
  }
  const wrong = kind === 'digit' ? /[^0-9]/ : /[^A-Z]/;
  const i = text.search(wrong);
  if (i === -1) return null;
  const char = text[i];
  const found = /[A-Z]/.test(char) ? `the letter ${char}` : /[0-9]/.test(char) ? `the digit ${char}` : describeOddCharacter(char);
  return {
    code,
    message: `${label} “${text}” should be ${kind === 'digit' ? 'digits' : 'letters'} only. Character ${part.from + i} is ${found}.`,
  };
}

/** One check per part. Each returns { meaning, values } or { error }. */
const CHECKS = {
  listing(part) {
    if (part.text === 'L') return { meaning: 'Listed', values: { listingStatus: 'Listed' } };
    if (part.text === 'U') return { meaning: 'Unlisted', values: { listingStatus: 'Unlisted' } };
    if (part.text.length !== 1) return { error: checkShape(part, ERROR.LISTING) };
    return {
      error: { code: ERROR.LISTING, message: `A CIN starts with L (listed) or U (unlisted). This starts with “${part.text}”.` },
    };
  },
  industry(part) {
    const error = checkShape(part, ERROR.INDUSTRY);
    if (error) return { error };
    return {
      meaning: part.text === '00000' ? 'Diversified business' : 'Main activity at registration (NIC code)',
      values: { industryCode: part.text },
    };
  },
  state(part) {
    const error = checkShape(part, ERROR.STATE);
    if (error) return { error };
    const found = STATE_CODES[part.text];
    if (!found) {
      const hint = STATE_CODE_HINTS[part.text];
      return {
        error: {
          code: ERROR.STATE,
          message: `“${part.text}” (${place(part)}) is not a state code used in CINs.${hint ? ` ${hint}` : ''}`,
        },
      };
    }
    return {
      meaning: found.note ? `${found.state} (${found.note})` : found.state,
      values: { state: found.state, stateCode: part.text },
    };
  },
  year(part, currentYear) {
    const error = checkShape(part, ERROR.YEAR);
    if (error) return { error };
    const year = Number(part.text);
    if (year > currentYear) {
      return { error: { code: ERROR.YEAR_FUTURE, message: `The year ${part.text} (${place(part)}) is in the future.` } };
    }
    if (year < EARLIEST_YEAR) {
      return {
        error: {
          code: ERROR.YEAR_OLD,
          message: `The year ${part.text} (${place(part)}) is too early. Company registration in India began in ${EARLIEST_YEAR}.`,
        },
      };
    }
    return { meaning: `Incorporated in ${year}`, values: { incorporationYear: year } };
  },
  type(part) {
    const error = checkShape(part, ERROR.TYPE);
    if (error) return { error };
    const found = COMPANY_TYPES[part.text];
    if (!found) {
      return {
        error: { code: ERROR.TYPE, message: `“${part.text}” (${place(part)}) is not a company type used in CINs. Common ones are PTC, PLC and OPC.` },
      };
    }
    return { meaning: found.name, values: { companyType: found.name, companyTypeCode: part.text } };
  },
  registration(part) {
    const error = checkShape(part, ERROR.REGISTRATION);
    if (error) return { error };
    if (part.text === '000000') {
      return { error: { code: ERROR.REGISTRATION, message: 'The registration number is all zeros. Registrars count up from 1, so this cannot be a real one.' } };
    }
    return { meaning: 'Serial number given by the registrar', values: { registrationNumber: part.text } };
  },
};

function lengthMessage(text) {
  const gap = CIN_LENGTH - text.length;
  return `A CIN has ${CIN_LENGTH} characters. This has ${text.length}, so ${plural(Math.abs(gap), 'character')} ${
    Math.abs(gap) === 1 ? 'is' : 'are'
  } ${gap > 0 ? 'missing' : 'extra'}.`;
}

function unusualCombinations(values) {
  const notes = [];
  const type = COMPANY_TYPES[values.companyTypeCode];
  if (values.listingStatus === 'Listed' && type.isPrivate) {
    notes.push('Marked as listed, but the type is private. That is unusual, so check it on MCA.');
  }
  if (values.companyTypeCode === 'OPC' && values.incorporationYear < OPC_FROM) {
    notes.push('One person companies began with the 2013 Act. This one may have changed type later.');
  }
  return notes;
}

/**
 * Reads one CIN.
 * @param {string} rawInput
 * @param {{ currentYear?: number }} [options] currentYear can be fixed for tests
 */
export function parseCIN(rawInput, { currentYear = new Date().getFullYear() } = {}) {
  const cleaned = cleanText(rawInput);
  const text = cleaned.replace(/[\s\-/_.]/g, '');
  const base = { input: rawInput, normalizedInput: text, identifierType: 'CIN', entityType: 'Company' };
  const notes = text !== cleaned ? ['Spaces or dashes inside the number were ignored.'] : [];

  const odd = [...text].find((c) => !/[A-Z0-9]/.test(c));
  const pieces = splitParts(text);
  const errors = [];
  if (text.length !== CIN_LENGTH) errors.push({ code: ERROR.LENGTH, message: lengthMessage(text) });
  if (odd && !pieces) errors.push({ code: ERROR.CHARACTERS, message: `“${odd}” is not allowed. A CIN has only the letters A to Z and digits.` });

  const values = {};
  const parts = (pieces ?? []).map((part) => {
    const outcome = CHECKS[part.key](part, currentYear);
    if (outcome.error) errors.push(outcome.error);
    else Object.assign(values, outcome.values);
    return {
      key: part.key,
      label: part.label,
      text: part.text,
      meaning: outcome.error ? null : outcome.meaning,
      problem: outcome.error ? outcome.error.message : null,
      ok: !outcome.error,
    };
  });

  const isValid = errors.length === 0;
  let suggestion = null;
  if (!isValid) {
    const swapped = swapLookAlikes(text, CIN_SHAPE);
    if (swapped && parseCIN(swapped, { currentYear }).isValid) suggestion = swapped;
  }

  return createResult({
    ...base,
    ...(isValid ? values : {}),
    isValid,
    parts,
    errors: errors.map((e) => e.message),
    errorCodes: [...new Set(errors.map((e) => e.code))],
    notes: isValid ? [...notes, ...unusualCombinations(values)] : notes,
    suggestion,
  });
}
