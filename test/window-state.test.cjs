'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { place, SIZE } = require('../src/main/window-state');

const monitor = (id, x, y, width = 1920, height = 1080) => ({ id, bounds: { x, y, width, height }, workArea: { x, y, width, height: height - 40 } });
const main = monitor(1, 0, 0);
const second = monitor(2, 1920, 0);
const saved = (bounds, on, maximized = false) => ({ bounds, display: { id: on.id, bounds: on.bounds }, maximized });
const onSecond = saved({ x: 2200, y: 100, width: 900, height: 700 }, second);

test('the first start, and a file that makes no sense, get the usual size', () => {
  for (const bad of [undefined, {}, { bounds: { x: 'a', y: 0, width: 1, height: 1 } }, { bounds: { x: 0, y: 0, width: -5, height: 600 } }, { bounds: { x: 1e12, y: 0, width: 500, height: 600 } }]) {
    assert.deepEqual(place(bad, [main], main), { ...SIZE, maximized: false });
  }
});

test('it comes back to the same place on the same monitor', () => {
  assert.deepEqual(place(onSecond, [main, second], main), { x: 2200, y: 100, width: 900, height: 700, maximized: false });
  assert.equal(place({ ...onSecond, maximized: true }, [main, second], main).maximized, true);
});

test('with that monitor gone it opens in the middle of the main one', () => {
  assert.deepEqual(place(onSecond, [main], main), { x: 510, y: 170, width: 900, height: 700, maximized: false });
});

test('a monitor moved to the other side takes the window with it', () => {
  const left = monitor(2, -1920, 0);
  assert.deepEqual(place(onSecond, [main, left], main), { x: -1640, y: 100, width: 900, height: 700, maximized: false });
});

test('a monitor that only has a new number is known by where it is', () => {
  assert.equal(place(onSecond, [main, monitor(77, 1920, 0)], main).x, 2200);
});

test('a window larger than the screen is made to fit, and never smaller than the least', () => {
  const small = monitor(1, 0, 0, 1280, 720);
  const got = place(saved({ x: 100, y: 50, width: 3000, height: 2000 }, main), [small], small);
  assert.deepEqual([got.width, got.height], [1280, 680]);
  const tiny = place(saved({ x: 10, y: 10, width: 50, height: 50 }, main), [main], main);
  assert.deepEqual([tiny.width, tiny.height], [340, 560]);
});

test('a window whose title bar cannot be reached is brought back', () => {
  for (const bounds of [{ x: 100, y: -200 }, { x: 100, y: 1060 }, { x: 1880, y: 100 }, { x: -860, y: 100 }]) {
    const got = place(saved({ ...bounds, width: 900, height: 700 }, main), [main], main);
    assert.deepEqual([got.x, got.y], [510, 170], JSON.stringify(bounds));
  }
  // Half off the side, or across two monitors, can still be dragged: it is left where the person put it.
  assert.equal(place(saved({ x: -400, y: 100, width: 900, height: 700 }, main), [main], main).x, -400);
  assert.equal(place(saved({ x: 1500, y: 100, width: 900, height: 700 }, main), [main, second], main).x, 1500);
});
