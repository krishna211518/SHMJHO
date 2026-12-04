(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SAMJHOFinanceChecker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Checks only a deliberately explicit simple-interest statement format.
  // Rate is annual percentage; time is in years. No investment recommendation.
  function check(claim) {
    const text = String(claim || '');
    const m = text.match(/\bSI\s*:\s*P\s*=\s*(\d+(?:\.\d+)?)\s*,\s*R\s*=\s*(\d+(?:\.\d+)?)\s*%?\s*,\s*T\s*=\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s*,\s*SI\s*=\s*(\d+(?:\.\d+)?)\b/i);
    if (!m) return null;
    const principal = Number(m[1]), rate = Number(m[2]), years = Number(m[3]), supplied = Number(m[4]);
    if (![principal, rate, years, supplied].every(Number.isFinite) || principal < 0 || rate < 0 || years < 0) {
      return { supported: true, valid: false, note: 'NOT CHECKED — values must be finite and non-negative.' };
    }
    const expected = principal * rate * years / 100;
    const valid = Math.abs(expected - supplied) <= 1e-8 * Math.max(1, Math.abs(expected), Math.abs(supplied));
    return {
      supported: true,
      valid,
      expected,
      note: valid
        ? 'SIMPLE INTEREST MATCH: P × R × T / 100 = ' + expected + '. Assumes annual percentage rate and time in years; this checks arithmetic only.'
        : 'SIMPLE INTEREST MISMATCH: expected SI = ' + expected + ' using P × R × T / 100, but the claim gives ' + supplied + '. Assumes annual percentage rate and time in years.'
    };
  }
  return { check };
});
