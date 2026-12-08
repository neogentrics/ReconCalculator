'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spoken } = require('../src/renderer/speech');

test('every sign in a sum is said as a word', () => {
  assert.equal(spoken('5 + (−3) × 2 ÷ 4'), '5 plus open bracket minus 3 close bracket times 2 divided by 4');
  assert.equal(spoken('12.5% of 80-1*2/3x4'), '12.5 percent of 80 minus 1 times 2 divided by 3 times 4');
  assert.equal(spoken('-20'), 'minus 20');
  assert.equal(spoken(' of '), 'of');
  assert.equal(spoken('.'), 'point');
  assert.equal(spoken(' ÷ '), 'divided by');
});

test('thousands marks are not read out, and a decimal comma is', () => {
  assert.equal(spoken('1,234,567.5'), '1234567.5');
  assert.equal(spoken('1.234.567,5', ','), '1234567 comma 5');
  assert.equal(spoken('1 000 + ,5', ','), '1000 plus comma 5');
  assert.equal(spoken('12 000 000 - 5'), '12000000 minus 5');      // typed with plain spaces
});
