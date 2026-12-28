import { describe, expect, it } from 'vitest';
import { parseLLPIN } from '../src/engine/index.js';
import { REAL_LLPINS } from './realNumbers.js';

describe('LLPIN', () => {
  it.each([...REAL_LLPINS, 'AAA-1234'])('accepts %s', (llpin) => {
    const r = parseLLPIN(llpin);
    expect(r).toMatchObject({ isValid: true, entityType: 'LLP', normalizedInput: llpin, notes: [] });
  });
  it('never makes up a state, year, type or listing', () => {
    const r = parseLLPIN('AAA-1234');
    expect([r.state, r.incorporationYear, r.companyType, r.listingStatus]).toEqual([null, null, null, null]);
  });
  it.each(['AAA1234', 'aaa 1234', 'AAA–1234', 'LLPIN: AAA-1234'])('reads %s as AAA-1234', (text) => {
    expect(parseLLPIN(text)).toMatchObject({ isValid: true, normalizedInput: 'AAA-1234' });
  });
  it.each([
    ['AA-1234', /2 letters instead of 3/],
    ['AAAA-1234', /4 letters instead of 3/],
    ['AAA-123', /3 digits instead of 4/],
    ['AAA-12345', /5 digits instead of 4/],
    ['AAA-I234', /Character 4 is the letter I/],
    ['1AA-1234', /Character 1 is the digit 1/],
    ['AAA-12@4', /“@”/],
  ])('explains %s', (text, message) => {
    const r = parseLLPIN(text);
    expect(r.isValid).toBe(false);
    expect(r.errors[0]).toMatch(message);
  });
  it('offers AAA-1234 for AAA-I234', () => {
    expect(parseLLPIN('AAA-I234').suggestion).toBe('AAA-1234');
  });
});
