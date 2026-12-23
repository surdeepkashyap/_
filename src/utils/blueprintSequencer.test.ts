import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStaggerDelay, pickDroneTarget } from './blueprintSequencer';

test('computeStaggerDelay spreads wave delays cleanly within maxWaveSpanMs', () => {
  assert.equal(computeStaggerDelay(0, 10, 780), 0);
  assert.equal(computeStaggerDelay(9, 10, 780), 558);
  const largeLast = computeStaggerDelay(35, 36, 780);
  assert.ok(largeLast <= 785 && largeLast >= 740);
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
