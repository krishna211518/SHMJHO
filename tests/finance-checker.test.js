'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const checker = require('../finance-checker.js');

test('checks a matching simple-interest calculation', () => {
  assert.equal(checker.check('SI: P=1000, R=5%, T=2 years, SI=100').valid, true);
});
test('flags an incorrect simple-interest result', () => {
  assert.equal(checker.check('SI: P=1000, R=5, T=2 years, SI=120').valid, false);
});
test('accepts decimal inputs', () => {
  assert.equal(checker.check('SI: P=2500, R=4, T=0.5 years, SI=50').valid, true);
});
test('does not infer unsupported finance claims', () => {
  assert.equal(checker.check('This investment will definitely make a profit.'), null);
});
test('rejects negative values', () => {
  assert.equal(checker.check('SI: P=-1000, R=5, T=2 years, SI=100'), null);
});
