import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeCardHingeTransform,
  computeHorizontalScrubOffset,
  computeParallaxTransform,
  computeStickyProgress,
  getScrollytellingStage,
  project3DPoint,
} from './scroll3dMath';

test('clamp01 bounds values cleanly between 0 and 1', () => {
  assert.equal(clamp01(-0.4), 0);
  assert.equal(clamp01(0.45), 0.45);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeStickyProgress tracks scroll across sticky container height', () => {
  // Container top at 0 -> progress 0
  assert.equal(computeStickyProgress(0, 2400, 900), 0);
  // Midpoint -> containerTop = -750 of 1500 scrollable -> 0.5
  assert.equal(computeStickyProgress(-750, 2400, 900), 0.5);
  // Past end -> clamped to 1
  assert.equal(computeStickyProgress(-2000, 2400, 900), 1);
});

test('computeParallaxTransform returns zeroed shift at viewport center', () => {
  const centered = computeParallaxTransform(0.5, 1, 8);
  assert.equal(centered.translateY, 0);
  assert.equal(centered.rotateX, 0);
  assert.equal(centered.scale, 1);

  const topEdge = computeParallaxTransform(0, 1, 8);
  assert.ok(topEdge.translateY > 0);
  assert.ok(topEdge.rotateX > 0);
  assert.ok(topEdge.scale < 1);
});

test('project3DPoint projects origin to viewport center and scales closer points larger', () => {
  const origin = project3DPoint(0, 0, 0, 0, 0, 420, 400, 300);
  assert.equal(origin.sx, 400);
  assert.equal(origin.sy, 300);
  assert.equal(origin.scale, 1);

  const closer = project3DPoint(50, 0, -100, 0, 0, 420, 400, 300);
  const farther = project3DPoint(50, 0, 100, 0, 0, 420, 400, 300);
  assert.ok(closer.scale > farther.scale);
  assert.ok(closer.sx > farther.sx);
});

test('getScrollytellingStage maps normalized progress to 4 sequential ML stages', () => {
  assert.equal(getScrollytellingStage(0.1).code, '01');
  assert.equal(getScrollytellingStage(0.35).code, '02');
  assert.equal(getScrollytellingStage(0.6).code, '03');
  assert.equal(getScrollytellingStage(0.9).code, '04');
});

test('computeHorizontalScrubOffset scrubs symmetrically around viewport midpoint', () => {
  assert.equal(computeHorizontalScrubOffset(0.5, 1, 100), 0);
  assert.equal(computeHorizontalScrubOffset(1, 1, 100), 50);
  assert.equal(computeHorizontalScrubOffset(1, -1, 100), -50);
});

test('computeCardHingeTransform flattens cleanly at center and tilts at edges', () => {
  const flat = computeCardHingeTransform(0.5);
  assert.equal(flat.rotateX, 0);
  assert.equal(flat.translateZ, 0);
  assert.equal(flat.opacity, 1);

  const edge = computeCardHingeTransform(0);
  assert.ok(edge.rotateX > 0);
  assert.ok(edge.translateZ < 0);
  assert.ok(edge.opacity < 1);
});
