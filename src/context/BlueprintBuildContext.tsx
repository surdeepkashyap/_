import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { TargetPoint } from '../utils/blueprintSequencer';

export type BootPhase = 'booting' | 'constructing' | 'ready';

interface BlueprintBuildContextValue {
  buildKey: number;
  instant: boolean;
  bootPhase: BootPhase;
  activeTargets: TargetPoint[];
  registerTarget: (target: TargetPoint) => void;
  unregisterTarget: (id: string) => void;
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
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bootPhase, setBootPhase] = useState<BootPhase>(skipIntro ? 'ready' : 'booting');
  const targetsMapRef = useRef<Map<string, TargetPoint>>(new Map());
  const [activeTargets, setActiveTargets] = useState<TargetPoint[]>([]);
  const rafScheduledRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const instant = skipIntro || reducedMotion;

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
    },
    [flushTargets]
  );

  const value = useMemo(
    () => ({
      buildKey,
      instant,
      bootPhase,
      activeTargets,
      registerTarget,
      unregisterTarget,
    }),
    [buildKey, instant, bootPhase, activeTargets, registerTarget, unregisterTarget]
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
