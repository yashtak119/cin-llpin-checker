import { describe, expect, it } from 'vitest';
import { ERROR, parseCIN } from '../src/engine/index.js';
import { STATE_CODES } from '../src/data/stateCodes.js';
import { COMPANY_TYPES } from '../src/data/companyTypes.js';
import { REAL_CINS } from './realNumbers.js';

const read = (text) => parseCIN(text, { currentYear: 2026 });
const GOOD = 'L17110MH1973PLC019786';

describe('real CINs', () => {
  it.each(REAL_CINS)('%s', (cin, listing, state, year, type) => {
    const r = read(cin);
    expect(r.errors).toEqual([]);
    expect([r.listingStatus, r.state, r.incorporationYear, r.companyType]).toEqual([listing, state, year, type]);
    expect(r.parts.map((p) => p.text).join('')).toBe(cin);
  });
});

describe('code tables', () => {
  it('has the researched number of codes', () => {
    expect(Object.keys(STATE_CODES)).toHaveLength(47);
    expect(Object.keys(COMPANY_TYPES)).toHaveLength(12);
  });
  it.each(Object.keys(STATE_CODES))('accepts state %s', (code) => {
    expect(read(`U17110${code}2015PTC019786`).isValid).toBe(true);
  });
  it.each(Object.keys(COMPANY_TYPES))('accepts type %s', (code) => {
    expect(read(`U17110MH2015${code}019786`).isValid).toBe(true);
  });
  it('accepts the diversified industry code 00000', () => {
    expect(read('U00000MH2015PTC019786').isValid).toBe(true);
  });
});

describe('formatting that does not matter', () => {
  it.each([
    ['spaces around', `   ${GOOD}  `],
    ['lower case', GOOD.toLowerCase()],
    ['mixed case', 'l17110Mh1973pLc019786'],
    ['spaces inside', 'L17110 MH1973 PLC 019786'],
    ['dashes inside', 'L-17110-MH-1973-PLC-019786'],
    ['a CIN label', `CIN: ${GOOD}`],
    ['a CIN No. label', `CIN No. ${GOOD}`],
    ['list number', `12. ${GOOD}`],
    ['bullet', `• ${GOOD}`],
    ['quotes and comma', `"${GOOD}",`],
    ['invisible characters', `\uFEFF${GOOD}\u200B`],
    ['full-width characters', 'Ｌ17110MH1973PLC０19786'],
  ])('%s', (_, text) => {
    const r = read(text);
    expect(r.isValid).toBe(true);
    expect(r.normalizedInput).toBe(GOOD);
    expect(r.input).toBe(text);
  });
  it('says when it ignored spaces inside the number', () => {
    expect(read('L17110 MH1973 PLC 019786').notes).toHaveLength(1);
    expect(read(GOOD).notes).toHaveLength(0);
  });
});

describe('exactly what is wrong', () => {
  it.each([
    ['20 characters', 'L17110MH1973PLC01978', [ERROR.LENGTH], /1 character is missing/],
    ['22 characters', 'L17110MH1973PLC0197866', [ERROR.LENGTH], /1 character is extra/],
    ['first letter', 'X17110MH1973PLC019786', [ERROR.LISTING], /“X”/],
    ['state code', 'L17110XX1973PLC019786', [ERROR.STATE], /“XX”/],
    ['company type', 'L17110MH1973ABC019786', [ERROR.TYPE], /“ABC”/],
    ['letters in the year', 'L17110MH19X3PLC019786', [ERROR.YEAR], /letter X/],
    ['next year', 'L17110MH2027PLC019786', [ERROR.YEAR_FUTURE], /2027/],
    ['year before 1850', 'L17110MH1849PLC019786', [ERROR.YEAR_OLD], /1849/],
    ['zero registration number', 'L17110MH1973PLC000000', [ERROR.REGISTRATION], /all zeros/],
    ['symbol', 'L17110MH1973PL@019786', [ERROR.TYPE], /“@”/],
  ])('%s', (_, text, codes, message) => {
    const r = read(text);
    expect(r.isValid).toBe(false);
    expect(r.errorCodes).toEqual(codes);
    expect(r.errors.join(' ')).toMatch(message);
  });

  it('accepts the current year and 1850', () => {
    expect(read('L17110MH2026PLC019786').isValid).toBe(true);
    expect(read('L17110MH1850PLC019786').isValid).toBe(true);
  });
  it('names the short part, not only the total length', () => {
    expect(read('L1711MH1973PLC019786').errors[1]).toMatch(/Industry code “1711” has 4 digits/);
  });
  it('finds a missing and an extra character that cancel out at 21', () => {
    const r = read('L1711MH1973PLC0197866');
    expect(r.normalizedInput).toHaveLength(21);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toMatch(/Industry code/);
    expect(r.errors[1]).toMatch(/Registration number/);
  });
  it('reports every problem, not only the first', () => {
    expect(read('X17110ZZ2031ABC000000').errorCodes).toEqual([
      ERROR.LISTING, ERROR.STATE, ERROR.YEAR_FUTURE, ERROR.TYPE, ERROR.REGISTRATION,
    ]);
  });
  it('gives the CIN code when another system’s code is used', () => {
    expect(read('U17110UK2015PTC019786').errors[0]).toMatch(/UR or UT/);
    expect(read('U17110CG2015PTC019786').errors[0]).toMatch(/CT/);
  });
  it('spots a letter from another alphabet', () => {
    expect(read('L17110МH1973PLC019786').errors[0]).toMatch(/another alphabet/);
  });
  it('gives no decoded values for an invalid number', () => {
    const r = read('L17110XX1973PLC019786');
    expect([r.state, r.incorporationYear, r.companyType, r.listingStatus]).toEqual([null, null, null, null]);
  });
});

describe('suggestions', () => {
  it('offers a fix for O and 0 but keeps the number invalid', () => {
    const r = read('L1711OMH1973PLCO19786');
    expect(r.isValid).toBe(false);
    expect(r.suggestion).toBe(GOOD);
  });
  it('offers nothing when the fix would still be invalid', () => {
    expect(read('L1711OXX1973PLC019786').suggestion).toBeNull();
  });
});

describe('valid but unusual', () => {
  it('notes a listed private company', () => {
    const r = read('L01631KA2010PTC096843');
    expect(r.isValid).toBe(true);
    expect(r.notes[0]).toMatch(/unusual/);
  });
  it('notes a one person company from before 2013', () => {
    expect(read('U74999MH2005OPC123456').notes[0]).toMatch(/2013/);
    expect(read('U74999MH2015OPC123456').notes).toHaveLength(0);
  });
});
