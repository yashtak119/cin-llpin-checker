import { describe, expect, it } from 'vitest';
import { MAX_LINES, countEntries, validateBulkInput, validateIdentifier } from '../src/engine/index.js';
import { toClipboardTable, toCSV } from '../src/export/formatResults.js';

const run = (text) => validateBulkInput(text, { currentYear: 2026 });
const CIN = 'L17110MH1973PLC019786';

describe('other numbers', () => {
  it.each([
    ['F03117', /FCRN/],
    ['01234567', /DIN/],
    ['ABCDE1234F', /PAN/],
    ['27ABCDE1234F1Z5', /GSTIN/],
    ['123456789012345678901', /digits only/],
    ['hello world', /No number/],
    ['A1', /2 characters/],
    ['🙂', /No number/],
  ])('%s', (text, message) => {
    const r = validateIdentifier(text);
    expect(r.isValid).toBe(false);
    expect(r.errors[0]).toMatch(message);
  });
});

describe('a pasted list', () => {
  it('counts nothing for empty input', () => {
    for (const text of ['', '   ', '\n\n \r\n\t']) expect(run(text).summary.total).toBe(0);
  });
  it('skips blank lines and keeps the original line numbers', () => {
    const { results } = run(`\n${CIN}\r\n\r\nAAA-1234\n`);
    expect(results.map((r) => r.line)).toEqual([2, 4]);
  });
  it('adds up', () => {
    const { summary } = run(`${CIN}\nAAA-1234\nnope\n${CIN.toLowerCase()}`);
    expect(summary).toEqual({ total: 4, valid: 3, invalid: 1, companies: 2, llps: 1, duplicates: 1 });
  });
  it('points a duplicate to its first line', () => {
    expect(run(`${CIN}\nAAA-1234\n${CIN}`).results[2].notes).toEqual(['Same number as line 1.']);
  });
  it('reads numbers out of spreadsheet rows', () => {
    expect(run(`Reliance Industries Ltd\t${CIN}`).results.map((r) => r.normalizedInput)).toEqual([CIN]);
    expect(run(`${CIN}, AAA-1234; AAB-9032`).summary.valid).toBe(3);
    expect(run(`Reliance Industries ${CIN} active`).results[0].normalizedInput).toBe(CIN);
    expect(run('Some Company, U17110XX2015PTC019786').results[0].errors[0]).toMatch(/“XX”/);
  });
  it('does not cut a valid number out of a longer wrong one', () => {
    expect(run(`${CIN}9`).summary.valid).toBe(0);
    expect(run('AAA-12345').summary.valid).toBe(0);
  });
});

describe('very long input', () => {
  it('reads up to the limit and says how many lines it left out', () => {
    const { summary, skippedLines } = run(`${CIN}\n`.repeat(MAX_LINES + 25));
    expect(summary.total).toBe(MAX_LINES);
    expect(skippedLines).toBe(25);
  });
  it('checks 10,000 lines in under a second', () => {
    const text = Array.from({ length: 10000 }, (_, i) => `U17110MH2015PTC${String(i + 1).padStart(6, '0')}`).join('\n');
    const start = performance.now();
    expect(run(text).summary.valid).toBe(10000);
    expect(performance.now() - start).toBeLessThan(1000);
  });
  it.each([
    ['letters and digits', 'A1'.repeat(200000)],
    ['dots then a letter', `${'.'.repeat(400000)}a`],
    ['letter, dots, letter', `a${'.'.repeat(400000)}a`],
    ['a label and spaces', `CIN${' '.repeat(400000)}1`],
    ['bullets', '•'.repeat(300000)],
    ['commas', `${CIN}${','.repeat(400000)}`],
    ['spaces and dashes', ' -'.repeat(200000)],
  ])('is not frozen by one enormous line of %s', (_, line) => {
    const start = performance.now();
    run(line);
    expect(performance.now() - start).toBeLessThan(1000);
  });
  it('counts lines', () => {
    expect(countEntries('a\n\n b \r\nc')).toBe(3);
    const mixed = `${CIN}, AAA-1234\n1. AAA-7677\n\nReliance Industries, ${CIN}\nhello`;
    expect(countEntries(mixed)).toBe(validateBulkInput(mixed).summary.total);
    const tooMany = `${CIN}\n`.repeat(MAX_LINES + 5);
    expect(countEntries(tooMany)).toBe(MAX_LINES);
  });
});

describe('export', () => {
  const { results } = run(`${CIN}\nAAA-1234\n=1+1, "x"\nL17110XX1973PLC019786`);
  it('writes one row per result, with what was pasted and what is wrong', () => {
    const rows = toCSV(results).split('\r\n');
    expect(rows).toHaveLength(results.length + 1);
    expect(rows[1]).toContain('Maharashtra');
    expect(rows[2]).toContain('Not part of an LLPIN');
    expect(rows.at(-1)).toContain('is not a state code');
  });
  it('stops pasted text from running as an Excel formula', () => {
    expect(toCSV(results)).not.toMatch(/(^|,|\n)"?=/);
  });
  it('keeps the same number of columns in every clipboard row', () => {
    const widths = new Set(toClipboardTable(results).split('\n').map((row) => row.split('\t').length));
    expect(widths.size).toBe(1);
  });
});
