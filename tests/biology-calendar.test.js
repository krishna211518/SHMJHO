'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const biology = require('../biology-checker.js');
const calendar = require('../calendar-checker.js');

test('recognises standard DNA base pairing', () => {
  assert.equal(biology.check('A pairs with T and C pairs with G').valid, true);
});
test('checks a DNA complement sequence', () => {
  assert.equal(biology.check('DNA complement: ATGC = TACG').valid, true);
});
test('detects an incorrect DNA complement', () => {
  assert.equal(biology.check('DNA complement: ATGC = TAGC').valid, false);
});
test('leaves broad biological claims unchecked', () => {
  assert.equal(biology.check('All bacteria are harmful to humans.'), null);
});
test('checks a correct Gregorian weekday', () => {
  assert.equal(calendar.check('2024-02-29 is Thursday').valid, true);
});
test('detects an incorrect weekday', () => {
  assert.equal(calendar.check('2024-02-29 is Friday').valid, false);
});
test('rejects an invalid calendar date', () => {
  assert.equal(calendar.check('2025-02-29 is Saturday').valid, false);
});
test('leaves unsupported date formats unchecked', () => {
  assert.equal(calendar.check('Next Monday is a holiday.'), null);
});
