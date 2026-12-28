import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDaysBetweenUtc,
  computeScratchClearedPercent,
  computeWheelNextRotation,
  findNextUnprayedDuaIndex,
  formatTime,
  parseSavedCount,
  parseSavedIdList,
  wrapIndex,
} from './birthdayLogic';

test('formatTime formats valid and invalid durations', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(65.9), '01:05');
  assert.equal(formatTime(-10), '00:00');
  assert.equal(formatTime(Number.NaN), '00:00');
  assert.equal(formatTime(Number.POSITIVE_INFINITY), '00:00');
});

test('calculateDaysBetweenUtc computes exact 18-year milestone days', () => {
  assert.equal(calculateDaysBetweenUtc(2008, 11, 28, 2026, 11, 28), 6574);
});

test('computeWheelNextRotation lands accurately on winning slice center', () => {
  const sliceCount = 8;
  const winIdx = 2; // slice 2 spans 90..135 deg, center = 112.5 deg
  const next = computeWheelNextRotation(0, winIdx, sliceCount, 5);
  assert.ok(next >= 360 * 5);
  // At pointer top (0 deg), wheel rotation puts slice center under top pointer
  assert.equal((next + 112.5) % 360, 0);

  const next2 = computeWheelNextRotation(next, 5, sliceCount, 5);
  assert.ok(next2 > next + 360 * 4);
  assert.equal((next2 + (5 * 45 + 22.5)) % 360, 0);
});

test('wrapIndex handles positive and negative offsets', () => {
  assert.equal(wrapIndex(0, 4), 0);
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(-5, 4), 3);
});

test('findNextUnprayedDuaIndex selects first unprayed item or wraps to 0', () => {
  assert.equal(findNextUnprayedDuaIndex([1, 2, 3], new Set([1])), 1);
  assert.equal(findNextUnprayedDuaIndex([1, 2, 3], new Set([1, 2, 3])), 0);
});

test('computeScratchClearedPercent calculates cleared ratio safely', () => {
  const halfCleared = new Uint8Array(64 * 4);
  halfCleared[3] = 0; // cleared
  halfCleared[67] = 0; // cleared
  halfCleared[131] = 255; // opaque
  halfCleared[195] = 255; // opaque
  assert.equal(computeScratchClearedPercent(halfCleared, 64), 50);
  assert.equal(computeScratchClearedPercent([], 64), 0);
});

test('storage parsers reject malformed data gracefully', () => {
  assert.deepEqual(parseSavedIdList('[1, 2, "bad", 3]'), [1, 2, 3]);
  assert.deepEqual(parseSavedIdList('{invalid'), []);
  assert.equal(parseSavedCount('12'), 12);
  assert.equal(parseSavedCount('-5'), 0);
  assert.equal(parseSavedCount('oops'), 0);
});
