import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPerformanceProfile } from './deviceProfile.ts';

test('detectPerformanceProfile selects full tier for standard desktop environments', () => {
  const profile = detectPerformanceProfile({
    innerWidth: 1440,
    maxTouchPoints: 0,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    reducedMotion: false,
    saveData: false,
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0',
  });
  assert.equal(profile.tier, 'full');
  assert.equal(profile.isMobileViewport, false);
  assert.equal(profile.isTouch, false);
});

test('detectPerformanceProfile selects lite tier for mobile phones and touch tablets', () => {
  const phone = detectPerformanceProfile({
    innerWidth: 390,
    maxTouchPoints: 5,
    hardwareConcurrency: 6,
    reducedMotion: false,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  });
  assert.equal(phone.tier, 'lite');
  assert.equal(phone.isMobileViewport, true);
  assert.equal(phone.isTouch, true);
});

test('detectPerformanceProfile selects lite tier for low-end PCs, data saver, or reduced motion', () => {
  const lowEnd = detectPerformanceProfile({
    innerWidth: 1366,
    maxTouchPoints: 0,
    hardwareConcurrency: 2,
    deviceMemory: 2,
    reducedMotion: false,
  });
  assert.equal(lowEnd.tier, 'lite');
  assert.equal(lowEnd.isLowEndHardware, true);

  const reduced = detectPerformanceProfile({
    innerWidth: 1440,
    maxTouchPoints: 0,
    hardwareConcurrency: 8,
    reducedMotion: true,
  });
  assert.equal(reduced.tier, 'lite');
});
