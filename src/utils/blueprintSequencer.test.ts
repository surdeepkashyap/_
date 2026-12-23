import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBootScanlineY,
  computeStaggerDelay,
  computeTypingDurationMs,
  pickDroneTarget,
  sliceTextSlicesByProgress,
} from './blueprintSequencer';

test('computeStaggerDelay spreads wave delays cleanly within maxWaveSpanMs', () => {
  assert.equal(computeStaggerDelay(0, 10, 460), 0);
  assert.equal(computeStaggerDelay(9, 10, 460), 432);
  const largeLast = computeStaggerDelay(35, 36, 460);
  assert.ok(largeLast <= 465 && largeLast >= 440);
});

test('pickDroneTarget distributes drones cleanly across active targets', () => {
  assert.equal(pickDroneTarget([], 0), null);
  const targets = [
    { id: 'a', left: 10, top: 10, width: 100, height: 40 },
    { id: 'b', left: 150, top: 10, width: 100, height: 40 },
  ];
  assert.equal(pickDroneTarget(targets, 0)?.id, 'a');
  assert.equal(pickDroneTarget(targets, 1)?.id, 'b');
  assert.equal(pickDroneTarget(targets, 2)?.id, 'a');
});

test('computeTypingDurationMs scales cleanly within snappy bounds', () => {
  assert.equal(computeTypingDurationMs(0), 0);
  assert.equal(computeTypingDurationMs(5), 220);
  assert.equal(computeTypingDurationMs(20), 270);
  assert.equal(computeTypingDurationMs(400), 620);
});

test('sliceTextSlicesByProgress distributes characters sequentially across text nodes', () => {
  assert.deepEqual(sliceTextSlicesByProgress([4, 6, 5], 0), [0, 0, 0]);
  assert.deepEqual(sliceTextSlicesByProgress([4, 6, 5], 0.5), [4, 3, 0]);
  assert.deepEqual(sliceTextSlicesByProgress([4, 6, 5], 1), [4, 6, 5]);
  assert.deepEqual(sliceTextSlicesByProgress([], 0.5), []);
});

test('computeBootScanlineY sweeps cleanly from top (0) to bottom (viewportHeight)', () => {
  assert.equal(computeBootScanlineY(900, 0, 900), 0);
  assert.equal(computeBootScanlineY(900, 450, 900), 450);
  assert.equal(computeBootScanlineY(900, 900, 900), 900);
  assert.equal(computeBootScanlineY(900, 1500, 900), 900);
});


