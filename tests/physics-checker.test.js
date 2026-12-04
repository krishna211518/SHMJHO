'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const checker = require('../physics-checker.js');

test('recognises supported speed formula', () => {
  assert.equal(checker.check('speed = distance / time').valid, true);
});
test('recognises velocity formula', () => {
  assert.equal(checker.check('velocity = displacement / time').valid, true);
});
test('accepts multiplication symbols after normalization', () => {
  assert.equal(checker.check('distance = speed × time').valid, true);
});
test('flags unsupported physics identity as not checked', () => {
  const result = checker.check('speed = distance × time');
  assert.equal(result.supported, false);
  assert.match(result.note, /NOT CHECKED/);
});
test('does not classify unrelated prose as a physics formula', () => {
  assert.equal(checker.check('The speed of the car changed.'), null);
});
