export type PerformanceTier = 'lite' | 'full';

export interface DeviceSignals {
  innerWidth: number;
  maxTouchPoints: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  reducedMotion: boolean;
  saveData?: boolean;
  userAgent?: string;
}

export interface PerformanceProfile {
  tier: PerformanceTier;
  isTouch: boolean;
  isMobileViewport: boolean;
  isLowEndHardware: boolean;
  reducedMotion: boolean;
}

const MOBILE_UA_RE = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;

export function detectPerformanceProfile(signals: DeviceSignals): PerformanceProfile {
  const isMobileViewport = signals.innerWidth > 0 && signals.innerWidth < 768;
  const isTouch = signals.maxTouchPoints > 0 || MOBILE_UA_RE.test(signals.userAgent ?? '');
  const lowCores =
    typeof signals.hardwareConcurrency === 'number' &&
    signals.hardwareConcurrency > 0 &&
    signals.hardwareConcurrency <= 2;
  const lowMemory =
    typeof signals.deviceMemory === 'number' &&
    signals.deviceMemory > 0 &&
    signals.deviceMemory <= 2;

  const isLowEndHardware = lowCores || lowMemory || Boolean(signals.saveData);
  const isTouchTabletOrPhone = isTouch && signals.innerWidth < 1024;

  const tier: PerformanceTier =
    signals.reducedMotion ||
    isMobileViewport ||
    isTouchTabletOrPhone ||
    isLowEndHardware ||
    MOBILE_UA_RE.test(signals.userAgent ?? '')
      ? 'lite'
      : 'full';

  return {
    tier,
    isTouch,
    isMobileViewport,
    isLowEndHardware,
    reducedMotion: signals.reducedMotion,
  };
}

export function readWindowPerformanceProfile(): PerformanceProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'lite',
      isTouch: false,
      isMobileViewport: false,
      isLowEndHardware: false,
      reducedMotion: false,
    };
  }

  const nav = window.navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  return detectPerformanceProfile({
    innerWidth: window.innerWidth,
    maxTouchPoints: nav.maxTouchPoints ?? 0,
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData,
    userAgent: nav.userAgent,
  });
}
