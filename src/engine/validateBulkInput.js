import { cleanText } from './cleanLine.js';
import { validateIdentifier } from './validateIdentifier.js';

/** More lines than this are not read, and the page says so. */
export const MAX_LINES = 10000;

/** Finds numbers inside a longer line, such as "Reliance Industries, L17110...". */
const CIN_IN_TEXT = /(?<![A-Z0-9])[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}(?![A-Z0-9])/g;
const LLPIN_IN_TEXT = /(?<![A-Z0-9-])[A-Z]{3}-\d{4}(?![A-Z0-9-])/g;
const SEPARATORS = /[,;|\t]+/;

const looksLikeNumber = (piece) => {
  const text = cleanText(piece).replace(/[\s\-/_.]/g, '');
  return /\d/.test(text) && text.length >= 5 && text.length <= 30;
};

/**
 * Turns one pasted line into the numbers it holds. Most lines hold one.
 * Spreadsheet rows can also hold a name, or several numbers.
 */
export function readLine(line) {
  const text = cleanText(line);
  const found = [...text.matchAll(CIN_IN_TEXT), ...text.matchAll(LLPIN_IN_TEXT)].sort((a, b) => a.index - b.index);
  if (found.length === 1 && found[0][0] === text) return { pieces: [line.trim()], ignoredText: false };

  const parts = line.split(SEPARATORS).filter((p) => p.trim());
  if (parts.length > 1) {
    const numbers = parts.filter(looksLikeNumber);
    if (numbers.length) {
      const pieces = numbers.flatMap((p) => readLine(p).pieces);
      return { pieces, ignoredText: numbers.length < parts.length };
    }
  }
  if (found.length) return { pieces: found.map((m) => m[0]), ignoredText: true };
  return { pieces: [line.trim()], ignoredText: false };
}

/** Counts the numbers in a paste without checking them. Gives the same total as validateBulkInput. */
export function countEntries(rawText) {
  let used = 0;
  let count = 0;
  for (const line of rawText.split(/\r\n|\r|\n/)) {
    if (used >= MAX_LINES) break;
    if (!cleanText(line)) continue;
    used += 1;
    count += readLine(line).pieces.length;
  }
  return count;
}

/**
 * Checks a whole paste.
 * @returns {{ results: object[], summary: object, skippedLines: number }}
 */
export function validateBulkInput(rawText, options) {
  const lines = rawText.split(/\r\n|\r|\n/);
  const results = [];
  const firstSeen = new Map();
  let used = 0;
  let skippedLines = 0;

  lines.forEach((line, index) => {
    if (!cleanText(line)) return;
    if (used >= MAX_LINES) {
      skippedLines += 1;
      return;
    }
    used += 1;
    const { pieces, ignoredText } = readLine(line);
    pieces.forEach((piece) => {
      const result = validateIdentifier(piece, options);
      result.id = results.length;
      result.line = index + 1;
      result.isDuplicate = false;
      if (ignoredText) result.notes.push('Other text on this line was ignored.');
      if (result.isValid) {
        const first = firstSeen.get(result.normalizedInput);
        if (first) {
          result.isDuplicate = true;
          result.notes.push(first === result.line ? 'Repeated on this line.' : `Same number as line ${first}.`);
        } else firstSeen.set(result.normalizedInput, result.line);
      }
      results.push(result);
    });
  });

  const count = (test) => results.filter(test).length;
  const valid = count((r) => r.isValid);
  return {
    results,
    skippedLines,
    summary: {
      total: results.length,
      valid,
      invalid: results.length - valid,
      companies: count((r) => r.isValid && r.entityType === 'Company'),
      llps: count((r) => r.isValid && r.entityType === 'LLP'),
      duplicates: count((r) => r.isDuplicate),
    },
  };
}
