import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFlightDurationMs,
  computeIdleOrbitPoint,
  computeRingPoint,
  easeInOutCubic,
  formatWireframeDimensions,
  getAgentCountForTier,
  pickNearestIdleAgentIndex,
  quadraticBezierPoint,
} from './agentChoreography.ts';

test('easeInOutCubic maps endpoints and midpoint smoothly', () => {
  assert.equal(easeInOutCubic(-0.2), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);
});

test('quadraticBezierPoint interpolates curved path accurately', () => {
  const p0 = { x: 0, y: 0 };
  const ctrl = { x: 50, y: 100 };
  const p2 = { x: 100, y: 0 };
  assert.deepEqual(quadraticBezierPoint(p0, ctrl, p2, 0), { x: 0, y: 0 });
  assert.deepEqual(quadraticBezierPoint(p0, ctrl, p2, 1), { x: 100, y: 0 });
  assert.deepEqual(quadraticBezierPoint(p0, ctrl, p2, 0.5), { x: 50, y: 50 });
});

test('computeFlightDurationMs clamps within responsive range', () => {
  assert.equal(computeFlightDurationMs(0), 210);
  assert.equal(computeFlightDurationMs(400), 370);
  assert.equal(computeFlightDurationMs(2000), 760);
});

test('computeIdleOrbitPoint stays bounded around center', () => {
  const p = computeIdleOrbitPoint(0, 720, 450, 900, 0, 0, 1, 1);
  assert.ok(p.x > 720 + 100);
  assert.ok(Math.abs(p.y - 450) < 0.001);
});

test('computeRingPoint distributes agents evenly around rect perimeter', () => {
  const rect = { left: 100, top: 200, width: 200, height: 60 };
  const p0 = computeRingPoint(0, 4, rect, 0);
  const p2 = computeRingPoint(2, 4, rect, 0);
  assert.ok(p0.x > 300);
  assert.ok(p2.x < 100);
});

test('formatWireframeDimensions hides tiny boxes and formats rounded dimensions', () => {
  assert.equal(formatWireframeDimensions(40, 24), null);
  assert.equal(formatWireframeDimensions(45.9, 12), null);
  assert.equal(formatWireframeDimensions(142.4, 36.6), '142 × 37');
});

test('pickNearestIdleAgentIndex chooses closest idle agent and ignores busy ones', () => {
  const agents = [
    { x: 10, y: 10, idle: false },
    { x: 500, y: 500, idle: true },
    { x: 120, y: 80, idle: true },
  ];
  assert.equal(pickNearestIdleAgentIndex(agents, 100, 70), 2);
  assert.equal(
    pickNearestIdleAgentIndex([{ x: 0, y: 0, idle: false }], 0, 0),
    -1
  );
});

test('getAgentCountForTier disables cursors for reduced motion and scales cleanly for phones vs desktop', () => {
  assert.equal(getAgentCountForTier('full', true), 0);
  assert.equal(getAgentCountForTier('lite', true), 0);
  assert.equal(getAgentCountForTier('lite', false), 4);
  assert.equal(getAgentCountForTier('full', false), 18);
});
