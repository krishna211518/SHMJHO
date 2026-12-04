(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SAMJHOBiologyChecker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const pairs = { A: 'T', T: 'A', C: 'G', G: 'C' };
  function check(claim) {
    const text = String(claim || '');
    const pairing = text.match(/\bA\s*(?:pairs?\s+with|↔|-)\s*T\b[\s\S]*\bC\s*(?:pairs?\s+with|↔|-)\s*G\b/i);
    if (pairing) return {
      supported: true, valid: true,
      note: 'SUPPORTED DNA BASE-PAIRING RULE: in standard DNA, A pairs with T and C pairs with G. This checks only the stated base-pairing rule, not any wider biological claim.'
    };
    const m = text.match(/\bDNA\s+complement\s*:\s*([ATCG]+)\s*=\s*([ATCG]+)\b/i);
    if (!m) return null;
    const sequence = m[1].toUpperCase(), supplied = m[2].toUpperCase();
    const expected = [...sequence].map(base => pairs[base]).join('');
    const valid = expected === supplied;
    return {
      supported: true, valid,
      note: valid
        ? 'DNA COMPLEMENT MATCH: the supplied sequence follows standard A–T and C–G pairing. This does not verify a wider genetics claim.'
        : 'DNA COMPLEMENT MISMATCH: expected ' + expected + ' for the supplied sequence, but received ' + supplied + '.'
    };
  }
  return { check };
});
