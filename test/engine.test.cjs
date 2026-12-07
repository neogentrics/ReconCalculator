'use strict';
// The arithmetic is exact. test/sums.tsv holds five hundred sums whose answers were worked out with SymPy
// (scripts/make-sums.py), and the app's answer must equal each one to the last digit, as a fraction and as shown.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Calc = require('../src/renderer/engine.js');

const rows = fs.readFileSync(path.join(__dirname, 'sums.tsv'), 'utf8').split(/\r?\n/).filter((line) => line && !line.startsWith('#')).map((line) => line.split('\t'));
const exact = (value) => `${value.s < 0n && value.n !== 0n ? '-' : ''}${value.n}/${value.d}`;
const work = (sum) => {
  const result = Calc.evaluate(sum);
  assert.ok(result.ok, `${sum}: ${result.error}`);
  return result.value;
};

test('all the sums in the table give the known answer, to the last digit', () => {
  assert.strictEqual(rows.length, 500);
  const wrong = [];
  for (const [sum, value, shown] of rows) {
    const result = Calc.evaluate(sum);
    const got = result.ok ? [exact(result.value), Calc.format(result.value, 10).text] : [result.error, ''];
    if (got[0] !== value || got[1] !== shown) wrong.push(`${sum}\n    expected ${value}  ${shown}\n    got      ${got[0]}  ${got[1]}`);
  }
  assert.deepStrictEqual(wrong, [], `${wrong.length} wrong:\n  ${wrong.slice(0, 10).join('\n  ')}`);
});

test('every answer in the table can go back into a sum without changing', () => {
  for (const [sum, value] of rows) assert.strictEqual(exact(work(Calc.literal(work(sum)))), value, sum);
});

test('a sum that can’t be done says why, in words', () => {
  const cases = [
    ['1 ÷ 0', 'divide-by-zero'], ['5 / (3 - 3)', 'divide-by-zero'], ['0 ÷ 0', 'divide-by-zero'], ['1 ÷ 0%', 'divide-by-zero'],
    ['', 'empty'], ['   ', 'empty'], ['=', 'empty'],
    ['2 +', 'unfinished'], ['× 3', 'unfinished'], ['()', 'bracket'], ['(2 + 3', 'bracket'], ['2 + 3)', 'bracket'], [')', 'bracket'],
    ['1,5 + 1', 'comma'], ['1,0000', 'number'], [',5', 'comma'], ['1.2.3', 'number'],
    ['1 000', 'missing-sign'], ['(2)3', 'missing-sign'], ['10%(5)', 'missing-sign'],
    ['6 ÷ 2(1 + 2)', 'two-ways'], ['5%%', 'percent'], ['5 of 10', 'of'],
    ['2 + apples', 'unknown'], ['$5', 'unknown'], ['2^3', 'unknown'], ['2 = 2', 'unknown'], ['Infinity', 'unknown'], ['NaN', 'unknown'],
    ['1e99999', 'too-big'], ['1e10000 × 1e10000 × 1e10000', 'too-big'],
    [`${'('.repeat(300)}1${')'.repeat(300)}`, 'too-deep'], [`${'-'.repeat(300)}1`, 'too-deep'], ['1'.repeat(50001), 'too-long'],
  ];
  for (const [sum, code] of cases) {
    const result = Calc.evaluate(sum);
    assert.strictEqual(result.ok, false, `${sum.slice(0, 40)} should not work`);
    assert.strictEqual(result.code, code, `${sum.slice(0, 40)}: ${result.error}`);
    assert.match(result.error, /^[“A-Z].*\.$/, 'the message is a sentence');
  }
  assert.strictEqual(Calc.evaluate('1 ÷ 0').error, 'You can’t divide by zero.');
});

test('the screen says what the number is: exact, rounded, or repeating', () => {
  const show = (sum, digits) => Calc.format(work(sum), digits);
  assert.deepStrictEqual(show('0.1 + 0.2'), { text: '0.3', exact: true, repeating: null, fraction: '3/10' });
  assert.deepStrictEqual(show('1 ÷ 3', 4), { text: '0.3333', exact: false, repeating: '0.(3)', fraction: '1/3' });
  assert.deepStrictEqual(show('-1 ÷ 6', 4), { text: '-0.1667', exact: false, repeating: '-0.1(6)', fraction: '-1/6' });
  assert.strictEqual(show('22 ÷ 7').repeating, '3.(142857)');
  assert.strictEqual(show('1 ÷ 97').repeating, null, 'a block of 96 digits is not written out');
  assert.strictEqual(show('1 - 1 ÷ 3e12', 4).text, '1.0000', 'rounding up keeps the places, so it is seen to be rounded');
  assert.strictEqual(show('1 ÷ 3', 30).text, `0.${'3'.repeat(30)}`);
  assert.strictEqual(show('2 × 3').fraction, null);
  const tiny = show('1 ÷ 1e300 ÷ 3', 4);
  assert.strictEqual(tiny.text, `0.${'0'.repeat(300)}3333`, 'a tiny answer is never shown as 0');
});

test('putting an answer back keeps it exact', () => {
  const third = Calc.literal(work('1 ÷ 3'));
  assert.strictEqual(third, '(1÷3)');
  assert.strictEqual(exact(work(`${third} × 3`)), '1/1');
  assert.strictEqual(Calc.literal(work('0 - 5')), '(-5)');
  assert.strictEqual(Calc.literal(work('0.1 + 0.2')), '0.3');
});

test('plus or minus changes the sign of what the sum ends with, and twice puts it back', () => {
  const cases = [
    ['5', '−5'], ['5 + 3', '5 + (−3)'], ['8 × 2.5', '8 × (−2.5)'], ['200 + 10%', '200 + −10%'], ['(2 + 3)', '−(2 + 3)'],
    ['4 × (2 + 3)', '4 × (−(2 + 3))'], ['(7', '(−7'], ['1 + 1e-5', '1 + (−1e-5)'], ['10% of 50', '10% of (−50)'],
  ];
  for (const [sum, signed] of cases) assert.strictEqual(Calc.toggleSign(sum), signed, sum);
  for (const [sum] of cases.filter(([s]) => !['4 × (2 + 3)', '(7'].includes(s))) {
    assert.strictEqual(exact(work(Calc.toggleSign(Calc.toggleSign(sum)))), exact(work(sum)), `twice: ${sum}`);
  }
  assert.strictEqual(exact(work(Calc.toggleSign('200 + 10%'))), '180/1');
  assert.strictEqual(Calc.toggleSign('5 − 3'), '5 − (−3)');
  assert.strictEqual(Calc.toggleSign(''), '−');
  assert.strictEqual(Calc.toggleSign('5 +'), '5 +');
});
