'use strict';
// Exact everyday arithmetic. Every number is held as a fraction of two whole numbers (fraction.js on BigInt), so
// 0.1 + 0.2 is 0.3 and 1 ÷ 3 × 3 is 1. No float is used anywhere in a sum. The page loads this as a script; the tests
// load it with require. test/sums.tsv holds the answers it must give.
//
// What a typed sum means:
//   sum     = product (('+' | '−') product)*
//   product = signed (('×' | '÷') signed | '(' …)*
//   signed  = ('−' | '+')* value
//   value   = (number | '(' sum ')') ['%' ['of' signed]]
// Percent, as desk and phone calculators do it:
//   10%            0.1
//   12.5% of 80    10
//   200 + 10%      220    (10% of what's on the left is added)
//   200 − 10%      180
//   200 × 10%      20
//   10% + 5%       15%    (two percents just add)
// A percent takes the left side only when it stands alone: in 50 + 10% × 2 it is the plain number 0.1.
//
// How numbers are written is a `style`: { decimal: '.' or ',', group: what goes between thousands, or '' }. Whichever
// mark is not the decimal one may always group thousands in a typed sum (1,000, or 1.000 with a decimal comma), and a
// space may too when the style says so. History is saved in one style, CANONICAL, and rewritten for the screen.
(function (root) {
  const Fraction = typeof require === 'function' ? require('fraction.js') : root.Fraction;

  const MAX_LENGTH = 50000;      // characters in a sum: room for any answer put back into one
  const MAX_DIGITS = 20000;      // digits in either half of a fraction
  const MAX_EXPONENT = 10000;    // 1e10000
  const MAX_DEPTH = 200;         // brackets or signs inside each other
  const MAX_EXACT_PLACES = 200;  // a decimal that ends within this many places is shown in full
  const MAX_PERIOD = 60;         // the longest repeating block written out

  class SumError extends Error {
    constructor(code, message) { super(message); this.code = code; }
  }
  const fail = (code, message) => { throw new SumError(code, message); };

  const PLAIN = { decimal: '.', group: '' };
  const CANONICAL = { decimal: '.', group: ',' };
  const SPACE = '\u00a0';                 // written between thousands; any of these three is read
  const SPACES = ' \u00a0\u202f';

  /** The style for the saved choices: decimal 'point' or 'comma'; thousands 'none', 'mark' or 'space'. */
  function style({ decimal, thousands } = {}) {
    const point = decimal === 'comma' ? ',' : '.';
    const mark = point === ',' ? '.' : ',';
    return { decimal: point, group: thousands === 'mark' ? mark : thousands === 'space' ? SPACE : '' };
  }

  /** The patterns for one style. `mark` is the sign that is not the decimal one. */
  function patterns({ decimal, group }) {
    const mark = decimal === ',' ? '.' : ',';
    const point = `\\${decimal}`;
    const between = `\\${mark}${group === SPACE ? SPACES : ''}`;
    // Thousands are grouped in threes by one kind of mark, and never start with a 0: 0,125 is not one hundred and twenty-five.
    const grouped = `[1-9]\\d{0,2}([${between}])\\d{3}(?:\\2\\d{3})*`;
    const whole = `(?:${grouped}|\\d+)(?:${point}\\d*)?|${point}\\d+`;
    return {
      mark,
      number: new RegExp(`^(${whole})(?:[eE]([+\\-−]?\\d+))?`),
      last: `(?:\\d{1,3}(?:[${between}]\\d{3})+|\\d+)(?:${point}\\d*)?|${point}\\d+`,
      ungroup: new RegExp(`[${between}]`, 'g'),
    };
  }

  const group = (digits, between) => (between ? digits.replace(/\B(?=(\d{3})+$)/g, between) : digits);

  /** A plain result ("-1234.5", "0.1(6)", "1000/3") written in a style. */
  const dress = (text, to) => text.replace(/(\d+)(\.[\d()]*)?/g,
    (all, int, rest) => group(int, to.group) + (rest ? to.decimal + rest.slice(1) : ''));

  const SIGNS = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', '·': '*', x: '*', X: '*', '/': '/', '÷': '/', '%': '%', '(': '(', ')': ')' };
  function number(whole, exponent, decimal, ungroup) {
    const [int, frac = ''] = whole.replace(ungroup, '').split(decimal);
    let n = BigInt((int || '0') + frac);
    let d = 10n ** BigInt(frac.length);
    if (exponent !== undefined) {
      const e = Number(exponent.replace('−', '-'));
      if (Math.abs(e) > MAX_EXPONENT) fail('too-big', 'That number is too large or too small to work with.');
      if (e >= 0) n *= 10n ** BigInt(e);
      else d *= 10n ** BigInt(-e);
    }
    return new Fraction(n, d);
  }

  function tokens(text, how) {
    const { mark, number: NUMBER, ungroup } = patterns(how);
    const grouping = how.decimal === ','
      ? 'Points can only group thousands, as in 1.000. Use a comma for decimals.'
      : 'Commas can only group thousands, as in 1,000. Use a point for decimals.';
    const out = [];
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      const space = /^\s+/.exec(rest);
      if (space) { i += space[0].length; continue; }
      const found = NUMBER.exec(rest);
      if (found) {
        const next = rest[found[0].length] || '';
        if (next === mark) fail('comma', grouping);
        if (next === how.decimal || /\d/.test(next)) fail('number', `“${/^[\d.,]+/.exec(rest)[0]}” isn’t a number I can read.`);
        out.push({ type: 'number', text: found[0], value: number(found[1], found[3], how.decimal, ungroup) });
        i += found[0].length;
        continue;
      }
      if (/^of(?![a-z])/i.test(rest)) { out.push({ type: 'of', text: 'of' }); i += 2; continue; }
      const sign = SIGNS[text[i]];
      if (sign) { out.push({ type: sign, text: text[i] }); i += 1; continue; }
      if (text[i] === '=' && !text.slice(i + 1).trim()) break;      // a pasted “2 + 2 =”
      if (text[i] === ',' || text[i] === '.') fail('comma', grouping);
      const word = /^[^\s\d+\-−*×÷/()%]+/.exec(rest);
      fail('unknown', `I don’t know what “${(word ? word[0] : text[i]).slice(0, 12)}” means here.`);
    }
    return out;
  }

  const size = (f) => Math.max(f.n.toString().length, f.d.toString().length);
  const checked = (f) => (size(f) > MAX_DIGITS ? fail('too-big', 'That number is too large to work with.') : f);
  const HUNDRED = () => new Fraction(100n, 1n);

  function parse(list, how) {
    let at = 0;
    let depth = 0;
    const peek = () => list[at]?.type;
    const take = () => list[at++];
    const deeper = (fn) => {
      if (++depth > MAX_DEPTH) fail('too-deep', 'That sum has too many brackets or signs inside each other.');
      const result = fn();
      depth -= 1;
      return result;
    };

    // Each step returns { v: the value, percent: true when it is a percent standing alone }.
    function sum() {
      let left = product();
      while (peek() === '+' || peek() === '-') {
        const op = take().type;
        const right = product();
        // 200 + 10% adds a tenth of 200. 10% + 5% just adds, and is still a percent.
        const amount = right.percent && !left.percent ? checked(left.v.mul(right.v)) : right.v;
        left = { v: checked(op === '+' ? left.v.add(amount) : left.v.sub(amount)), percent: left.percent && right.percent };
      }
      return left;
    }

    function product() {
      let left = signed();
      for (;;) {
        const next = peek();
        if (next === '*') {
          take();
          left = { v: checked(left.v.mul(signed().v)), percent: false };
        } else if (next === '/') {
          take();
          const right = signed();
          // 6 ÷ 2(1 + 2) is read two ways by different people, so it isn't guessed.
          if (peek() === '(') fail('two-ways', 'That can be read two ways. Put a × or more brackets before the “(”.');
          if (right.v.n === 0n) fail('divide-by-zero', left.v.n === 0n ? 'Zero divided by zero has no answer.' : 'You can’t divide by zero.');
          left = { v: checked(left.v.div(right.v)), percent: false };
        } else if (next === '(' && !left.percent) {
          left = { v: checked(left.v.mul(signed().v)), percent: false };    // 2(3 + 4)
        } else {
          return left;
        }
      }
    }

    function signed() {
      if (peek() === '-' || peek() === '+') {
        const op = take().type;
        const inner = deeper(signed);
        return { v: op === '-' ? inner.v.neg() : inner.v, percent: inner.percent };
      }
      return value();
    }

    function value() {
      const token = take();
      if (!token) fail('unfinished', 'The sum isn’t finished.');
      let v;
      if (token.type === 'number') {
        v = checked(token.value);
      } else if (token.type === '(') {
        v = deeper(sum).v;
        if (peek() !== ')') fail('bracket', 'A closing bracket “)” is missing.');
        take();
      } else if (token.type === ')') {
        fail('bracket', 'There is a “)” with nothing before it to close.');
      } else {
        fail('unfinished', `A number is missing before “${token.text}”.`);
      }
      if (peek() !== '%') return { v, percent: false };
      take();
      v = checked(v.div(HUNDRED()));
      if (peek() === '%') fail('percent', 'Only one % can follow a number.');
      if (peek() !== 'of') return { v, percent: true };
      take();
      return { v: checked(v.mul(deeper(signed).v)), percent: false };
    }

    if (!list.length) fail('empty', 'Type a sum first.');
    const result = sum();
    if (at < list.length) {
      const extra = list[at];
      if (extra.type === ')') fail('bracket', 'There is a “)” too many.');
      if (extra.type === 'of') fail('of', `“of” follows a percent, as in ${dress('12.5', how)}% of 80.`);
      fail('missing-sign', `A sign such as + or × is missing before “${extra.text}”.`);
    }
    return result.v;
  }

  /** Work out a typed sum: { ok: true, value } with an exact fraction, or { ok: false, code, error } in words. */
  function evaluate(text, how = PLAIN) {
    try {
      if (String(text).length > MAX_LENGTH) fail('too-long', 'That sum is too long.');
      return { ok: true, value: parse(tokens(String(text), how), how) };
    } catch (err) {
      if (err instanceof SumError) return { ok: false, code: err.code, error: err.message };
      throw err;
    }
  }

  /** How many places after the point a fraction with this denominator needs, or null when it never ends. */
  function places(d) {
    let rest = d;
    let twos = 0;
    let fives = 0;
    while (rest % 2n === 0n) { rest /= 2n; twos += 1; }
    while (rest % 5n === 0n) { rest /= 5n; fives += 1; }
    return { ends: rest === 1n, places: Math.max(twos, fives) };
  }

  /** The whole number `scaled` written with `after` digits after the point. */
  function point(scaled, after) {
    const text = scaled.toString().padStart(after + 1, '0');
    return after ? `${text.slice(0, -after)}.${text.slice(-after)}` : text;
  }

  /** The repeating decimal written as 0.1(6), or null when the block that repeats is too long to write. */
  function repeating(n, d, lead) {
    let rest = n % d;
    let before = '';
    for (let i = 0; i < lead; i++) { rest *= 10n; before += (rest / d).toString(); rest %= d; }
    const start = rest;
    let block = '';
    do {
      rest *= 10n;
      block += (rest / d).toString();
      rest %= d;
    } while (rest !== start && block.length < MAX_PERIOD);
    return rest === start ? `${n / d}.${before}(${block})` : null;
  }

  /**
   * A value as it is shown. A decimal that ends is written in full. One that never ends is rounded (half away from zero) to
   * `digits` places; below 1 the places are counted from the first digit that isn't zero, so a tiny answer never shows as 0.
   * Returns { text, exact, repeating, fraction }.
   */
  function format(value, digits = 10, how = PLAIN) {
    const { n, d } = value;
    const minus = value.s < 0n && n !== 0n ? '-' : '';
    const { ends, places: needed } = places(d);
    const fraction = d === 1n ? null : dress(`${minus}${n}/${d}`, how);
    if (ends && needed <= MAX_EXACT_PLACES) {
      return { text: dress(minus + point((n * 10n ** BigInt(needed)) / d, needed), how), exact: true, repeating: null, fraction };
    }
    let after = digits;
    if (n < d) {                       // count from the first digit that isn't zero
      let scaled = n * 10n;
      while (scaled < d) { scaled *= 10n; after += 1; }
    }
    const rounded = (n * 10n ** BigInt(after) * 2n + d) / (d * 2n);
    const written = ends || needed > MAX_PERIOD ? null : repeating(n, d, needed);
    return { text: dress(minus + point(rounded, after), how), exact: false, repeating: written && dress(minus + written, how), fraction };
  }

  /** A value written so that it can go back into a sum and mean exactly the same: 0.3, (-5) or (1÷3). */
  function literal(value, how = PLAIN) {
    const { n, d } = value;
    const minus = value.s < 0n && n !== 0n ? '-' : '';
    const { ends, places: needed } = places(d);
    if (!ends || needed > 1000) return `(${minus}${n}÷${d})`;
    const text = minus + point((n * 10n ** BigInt(needed)) / d, needed).replace('.', how.decimal);
    return minus ? `(${text})` : text;
  }

  /**
   * The plus-or-minus key: change the sign of the number or bracket the sum ends with. After + it is bracketed, 5 + (−3);
   * a percent is not, since 200 + (−10%) would no longer take a tenth of 200.
   */
  function toggleSign(text, how = PLAIN) {
    const { last } = patterns(how);
    const sum = text.replace(/\s+$/, '');
    if (!sum) return '−';
    const percent = sum.endsWith('%');
    const body = percent ? sum.slice(0, -1) : sum;
    let start;
    if (body.endsWith(')')) {
      let depth = 0;
      for (start = body.length - 1; start >= 0; start--) {
        if (body[start] === ')') depth += 1;
        if (body[start] === '(' && --depth === 0) break;
      }
      if (start < 0) return text;
      const bracketed = new RegExp(`^\\([-−](${last})\\)$`).exec(body.slice(start));
      if (bracketed) return body.slice(0, start) + bracketed[1] + (percent ? '%' : '');
    } else {
      const found = new RegExp(`(?:${last})(?:[eE][+\\-−]?\\d+)?$`).exec(body);
      if (!found) return text;
      start = found.index;
    }
    const before = sum.slice(0, start);
    const operand = sum.slice(start);
    if (/(^|[(+\-−–*×·/÷xX]|\bof)\s*[-−]$/.test(before)) return before.slice(0, -1) + operand;
    if (percent || /(^|\()\s*$/.test(before)) return `${before}−${operand}`;
    return `${before}(−${operand})`;
  }

  /**
   * A typed sum with its numbers rewritten from one style into another; everything else is left as typed. A number that
   * was grouped stays grouped when the new style groups. Something that is not a number in the old style is not touched.
   */
  function restyle(text, from, to) {
    const { number: NUMBER, ungroup } = patterns(from);
    let out = '';
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      const found = NUMBER.exec(rest);
      const broken = /^[\d.,]+/.exec(rest);
      if (found && !/^[\d.,]/.test(rest.slice(found[0].length))) {
        const [int, frac] = found[1].split(from.decimal);
        const digits = int.replace(ungroup, '');
        out += (found[2] ? group(digits, to.group) : digits) + (frac === undefined ? '' : to.decimal + frac) + found[0].slice(found[1].length);
        i += found[0].length;
      } else {
        const keep = broken ? broken[0] : rest[0];
        out += keep;
        i += keep.length;
      }
    }
    return out;
  }

  const api = { evaluate, format, literal, toggleSign, restyle, style, CANONICAL };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Calc = api;
}(this));
