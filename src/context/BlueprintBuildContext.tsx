import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import type { TargetPoint } from '../utils/blueprintSequencer';
import {
  readWindowPerformanceProfile,
  type PerformanceProfile,
  type PerformanceTier,
} from '../utils/deviceProfile';

export type BootPhase = 'booting' | 'constructing' | 'ready';
export type AgentCursorMode = 'arrow' | 'cross' | 'ibeam';

export interface LiveCursorJob {
  id: string;
  x: number;
  y: number;
  mode: AgentCursorMode;
  clickNonce: number;
  updatedAt: number;
}

interface BlueprintBuildContextValue {
  buildKey: number;
  instant: boolean;
  skipIntro: boolean;
  reducedMotion: boolean;
  performanceTier: PerformanceTier;
  isTouch: boolean;
  isMobileViewport: boolean;
  bootPhase: BootPhase;
  activeTargets: TargetPoint[];
  liveCursorsRef: MutableRefObject<Map<string, LiveCursorJob>>;
  registerTarget: (target: TargetPoint) => void;
  unregisterTarget: (id: string) => void;
  updateLiveCursor: (id: string, x: number, y: number, mode: AgentCursorMode) => void;
  triggerLiveClick: (id: string, x: number, y: number) => void;
  clearLiveCursor: (id: string) => void;
}

const BlueprintBuildContext = createContext<BlueprintBuildContextValue | null>(null);

export function BlueprintBuildProvider({
  buildKey,
  skipIntro,
  onBuildComplete,
  children,
}: {
  buildKey: number;
  skipIntro: boolean;
  onBuildComplete: () => void;
  children: ReactNode;
}) {
  const [profile, setProfile] = useState<PerformanceProfile>(() =>
    readWindowPerformanceProfile()
  );
  const [bootPhase, setBootPhase] = useState<BootPhase>(() =>
    skipIntro || profile.tier === 'lite' ? 'ready' : 'booting'
  );
  const targetsMapRef = useRef<Map<string, TargetPoint>>(new Map());
  const liveCursorsRef = useRef<Map<string, LiveCursorJob>>(new Map());
  const clickCounterRef = useRef(0);
  const [activeTargets, setActiveTargets] = useState<TargetPoint[]>([]);
  const rafScheduledRef = useRef(false);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(readWindowPerformanceProfile());
    };
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', syncProfile);
    window.addEventListener('resize', syncProfile);
    return () => {
      mq.removeEventListener('change', syncProfile);
      window.removeEventListener('resize', syncProfile);
    };
  }, []);

  const instant = skipIntro || profile.tier === 'lite';

  useEffect(() => {
    if (instant) {
      setBootPhase('ready');
      onBuildComplete();
      return;
    }

    setBootPhase('booting');
    const constructTimer = window.setTimeout(() => {
      setBootPhase('constructing');
    }, 900);

    const readyTimer = window.setTimeout(() => {
      setBootPhase('ready');
      onBuildComplete();
    }, 2400);

    return () => {
      window.clearTimeout(constructTimer);
      window.clearTimeout(readyTimer);
    };
  }, [buildKey, instant, onBuildComplete]);

  const flushTargets = useCallback(() => {
    if (rafScheduledRef.current) return;
    rafScheduledRef.current = true;
    window.requestAnimationFrame(() => {
      rafScheduledRef.current = false;
      setActiveTargets(Array.from(targetsMapRef.current.values()));
    });
  }, []);

  const registerTarget = useCallback(
    (target: TargetPoint) => {
      targetsMapRef.current.set(target.id, target);
      flushTargets();
    },
    [flushTargets]
  );

  const unregisterTarget = useCallback(
    (id: string) => {
      if (targetsMapRef.current.delete(id)) {
        flushTargets();
      }
      liveCursorsRef.current.delete(id);
    },
    [flushTargets]
  );

  const updateLiveCursor = useCallback(
    (id: string, x: number, y: number, mode: AgentCursorMode) => {
      const existing = liveCursorsRef.current.get(id);
      liveCursorsRef.current.set(id, {
        id,
        x,
        y,
        mode,
        clickNonce: existing?.clickNonce ?? 0,
        updatedAt: typeof performance !== 'undefined' ? performance.now() : 0,
      });
    },
    []
  );

  const triggerLiveClick = useCallback((id: string, x: number, y: number) => {
    clickCounterRef.current += 1;
    liveCursorsRef.current.set(id, {
      id,
      x,
      y,
      mode: 'arrow',
      clickNonce: clickCounterRef.current,
      updatedAt: typeof performance !== 'undefined' ? performance.now() : 0,
    });
  }, []);

  const clearLiveCursor = useCallback((id: string) => {
    liveCursorsRef.current.delete(id);
  }, []);

  const value = useMemo(
    () => ({
      buildKey,
      instant,
      skipIntro,
      reducedMotion: profile.reducedMotion,
      performanceTier: profile.tier,
      isTouch: profile.isTouch,
      isMobileViewport: profile.isMobileViewport,
      bootPhase,
      activeTargets,
      liveCursorsRef,
      registerTarget,
      unregisterTarget,
      updateLiveCursor,
      triggerLiveClick,
      clearLiveCursor,
    }),
    [
      buildKey,
      instant,
      skipIntro,
      profile.reducedMotion,
      profile.tier,
      profile.isTouch,
      profile.isMobileViewport,
      bootPhase,
      activeTargets,
      registerTarget,
      unregisterTarget,
      updateLiveCursor,
      triggerLiveClick,
      clearLiveCursor,
    ]
  );

  return (
    <BlueprintBuildContext.Provider value={value}>
      {children}
    </BlueprintBuildContext.Provider>
  );
}

export function useBlueprintBuild() {
  const ctx = useContext(BlueprintBuildContext);
  if (!ctx) {
    throw new Error('useBlueprintBuild must be used within BlueprintBuildProvider');
  }
  return ctx;
}
