import { useEffect, useMemo, useRef, useState } from 'react';
import { useBlueprintBuild, type AgentCursorMode } from '../context/BlueprintBuildContext';
import {
  computeFlightDurationMs,
  computeIdleOrbitPoint,
  computeRingPoint,
  easeInOutCubic,
  getAgentCountForTier,
  pickNearestIdleAgentIndex,
  quadraticBezierPoint,
  type Point2D,
} from '../utils/agentChoreography';
import { computeBootScanlineY } from '../utils/blueprintSequencer';

const AGENT_COLORS = ['#61AFEF', '#C9D1D9', '#8B949E', '#56B6C2', '#A5B4C8'];
const AGENT_ROLES = ['layout', 'type', 'model', 'copy', 'motion', 'pixels'];

interface ActiveFlight {
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  startTime: number;
  durationMs: number;
}

interface AgentState {
  index: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radiusScale: number;
  angularVel: number;
  wanderTarget: Point2D | null;
  wanderUntil: number;
  mode: AgentCursorMode;
  jobId: string | null;
  lastClickNonce: number;
  flight: ActiveFlight | null;
}

function createInitialAgents(count: number, width: number, height: number): AgentState[] {
  const cx = width * 0.5;
  const cy = height * 0.5;
  return Array.from({ length: count }, (_, index) => {
    const spreadAngle = (index / Math.max(1, count)) * Math.PI * 2;
    const spreadDist = 28 + (index % 4) * 20;
    return {
      index,
      x: cx + Math.cos(spreadAngle) * spreadDist,
      y: cy + Math.sin(spreadAngle) * spreadDist * 0.72,
      vx: 0,
      vy: 0,
      phase: spreadAngle + (index % 3) * 0.45,
      radiusScale: 0.78 + ((index * 17) % 10) * 0.05,
      angularVel: (0.9 + ((index * 13) % 7) * 0.09) * (index % 2 === 0 ? 1 : -1),
      wanderTarget: null,
      wanderUntil: 0,
      mode: 'arrow',
      jobId: null,
      lastClickNonce: 0,
      flight: null,
    };
  });
}

function triggerClickAnimation(el: HTMLDivElement) {
  el.classList.remove('is-clicking');
  void el.offsetWidth;
  el.classList.add('is-clicking');
}

export function BuilderDronesOverlay() {
  const {
    buildKey,
    skipIntro,
    reducedMotion,
    performanceTier,
    bootPhase,
    liveCursorsRef,
  } = useBlueprintBuild();

  const agentCount = useMemo(
    () => (skipIntro ? 0 : getAgentCountForTier(performanceTier, reducedMotion)),
    [performanceTier, reducedMotion, skipIntro]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const scanlineRef = useRef<HTMLDivElement | null>(null);
  const agentElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const bootPhaseRef = useRef(bootPhase);
  const bootStartRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);
  const inContactRingRef = useRef(false);
  const [inRing, setInRing] = useState(false);

  useEffect(() => {
    bootPhaseRef.current = bootPhase;
    if (bootPhase === 'booting') {
      bootStartRef.current = performance.now();
    }
  }, [bootPhase, buildKey]);

  // Observe #contact so idle agents smoothly switch to ring orbit around the CTA/heading
  useEffect(() => {
    if (agentCount === 0) return;
    const contactEl = document.getElementById('contact');
    if (!contactEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        inContactRingRef.current = visible;
        setInRing(visible);
      },
      { threshold: 0.2 }
    );
    observer.observe(contactEl);
    return () => observer.disconnect();
  }, [agentCount]);

  useEffect(() => {
    if (agentCount === 0) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const agents = createInitialAgents(agentCount, width, height);

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    let frameId = 0;
    let lastTime = performance.now();
    const assignedJobs = new Map<string, number>();

    const render = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      const phase = bootPhaseRef.current;
      const isBooting = phase === 'booting' && performanceTier === 'full';

      // Top-to-bottom boot scanline beam (desktop full only — phones never get blocked)
      const scanEl = scanlineRef.current;
      if (scanEl) {
        if (isBooting) {
          const elapsed = Math.max(0, now - bootStartRef.current);
          const beamY = computeBootScanlineY(height, elapsed, 900);
          scanEl.style.opacity = '1';
          scanEl.style.transform = `translate3d(0, ${beamY}px, 0)`;
        } else {
          scanEl.style.opacity = '0';
        }
      }

      // Clean up completed or stale live wireframe/typing jobs
      const liveJobs = liveCursorsRef.current;
      for (const [jobId, agentIdx] of Array.from(assignedJobs.entries())) {
        const job = liveJobs.get(jobId);
        if (!job || now - job.updatedAt > 900) {
          const agent = agents[agentIdx];
          if (agent && agent.jobId === jobId) {
            agent.jobId = null;
            agent.flight = null;
            agent.mode = 'arrow';
          }
          assignedJobs.delete(jobId);
        }
      }

      // Assign unassigned live jobs to nearest idle agent (smooth quadratic Bezier flight)
      if (!isBooting) {
        for (const job of liveJobs.values()) {
          if (assignedJobs.has(job.id)) continue;
          if (now - job.updatedAt > 650) continue;

          const nearestIdx = pickNearestIdleAgentIndex(
            agents.map((a) => ({ x: a.x, y: a.y, idle: a.jobId === null })),
            job.x,
            job.y
          );
          if (nearestIdx < 0) break;

          const agent = agents[nearestIdx];
          const dx = job.x - agent.x;
          const dy = job.y - agent.y;
          const dist = Math.hypot(dx, dy) || 1;
          const bend = (nearestIdx % 2 === 0 ? 1 : -1) * Math.min(110, dist * 0.28);
          agent.jobId = job.id;
          agent.vx = 0;
          agent.vy = 0;
          agent.flight = {
            startX: agent.x,
            startY: agent.y,
            ctrlX: (agent.x + job.x) * 0.5 - (dy / dist) * bend,
            ctrlY: (agent.y + job.y) * 0.5 + (dx / dist) * bend,
            targetX: job.x,
            targetY: job.y,
            startTime: now,
            durationMs: Math.min(340, computeFlightDurationMs(dist)),
          };
          assignedJobs.set(job.id, nearestIdx);
        }
      }

      // Compute contact ring target rect once per frame when in contact section
      let ringRect: { left: number; top: number; width: number; height: number } | null = null;
      if (!isBooting && inContactRingRef.current) {
        const contactHeading =
          document.querySelector('#contact h2') ||
          document.querySelector('#contact button[type="submit"]');
        if (contactHeading) {
          const r = contactHeading.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < height) {
            ringRect = { left: r.left, top: r.top, width: r.width, height: r.height };
          }
        }
      }

      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        const el = agentElsRef.current[i];

        if (a.jobId !== null) {
          const job = liveJobs.get(a.jobId);
          if (job) {
            if (a.flight) {
              const k = Math.min(1, (now - a.flight.startTime) / a.flight.durationMs);
              const e = easeInOutCubic(k);
              const pt = quadraticBezierPoint(
                { x: a.flight.startX, y: a.flight.startY },
                { x: a.flight.ctrlX, y: a.flight.ctrlY },
                { x: job.x, y: job.y },
                e
              );
              a.x = pt.x;
              a.y = pt.y;
              if (k >= 1) {
                a.flight = null;
              }
            } else {
              // Follow exact live corner drag (cross) or exact typed glyph right edge (ibeam)
              const follow = job.mode === 'ibeam' ? 0.52 : 0.44;
              a.x += (job.x - a.x) * follow;
              a.y += (job.y - a.y) * follow;
            }
            a.mode = job.mode;
            if (el && job.clickNonce > a.lastClickNonce) {
              a.lastClickNonce = job.clickNonce;
              triggerClickAnimation(el);
            }
          } else {
            a.jobId = null;
            a.flight = null;
            a.mode = 'arrow';
          }
        } else {
          a.mode = 'arrow';
          let tx: number;
          let ty: number;

          if (isBooting) {
            const pt = computeIdleOrbitPoint(
              a.index,
              width * 0.5,
              height * 0.5 - 16,
              Math.min(width, height),
              now,
              a.phase,
              a.radiusScale,
              a.angularVel
            );
            tx = pt.x;
            ty = pt.y;
          } else if (ringRect) {
            const pt = computeRingPoint(a.index, agents.length, ringRect, now);
            tx = pt.x;
            ty = pt.y;
          } else {
            let wt = a.wanderTarget;
            const needTarget =
              !wt ||
              now > a.wanderUntil ||
              Math.hypot(wt.x - a.x, wt.y - a.y) < 14;
            if (needTarget || !wt) {
              const padX = Math.min(48, width * 0.08);
              const padTop = 76;
              const padBottom = 86;
              wt = {
                x: padX + Math.random() * Math.max(80, width - padX * 2),
                y: padTop + Math.random() * Math.max(80, height - padTop - padBottom),
              };
              a.wanderTarget = wt;
              a.wanderUntil = now + 1500 + Math.random() * 2300;
            }
            tx = wt.x;
            ty = wt.y;
          }

          const k = isBooting ? 5 : ringRect ? 4.2 : 1.5;
          const maxSpeed = isBooting ? 2000 : ringRect ? 860 : performanceTier === 'lite' ? 320 : 480;
          let dvx = (tx - a.x) * k;
          let dvy = (ty - a.y) * k;
          const mag = Math.hypot(dvx, dvy);
          if (mag > maxSpeed) {
            dvx *= maxSpeed / mag;
            dvy *= maxSpeed / mag;
          }
          const smooth = Math.min(1, dt * 0.006);
          a.vx += (dvx - a.vx) * smooth;
          a.vy += (dvy - a.vy) * smooth;
          a.x += (a.vx * dt) / 1000;
          a.y += (a.vy * dt) / 1000;
        }

        if (el) {
          el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
          if (el.dataset.mode !== a.mode) {
            el.dataset.mode = a.mode;
          }
        }
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
    };
  }, [agentCount, buildKey, liveCursorsRef, performanceTier]);

  if (agentCount === 0) {
    return null;
  }

  const showDesktopBoot = bootPhase === 'booting' && performanceTier === 'full';

  return (
    <>
      {showDesktopBoot && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[55] grid place-items-center bg-[#0D1117]/92 transition-opacity duration-300"
        >
          <div className="grid h-[54px] w-[54px] place-items-center rounded-[13px] border border-[#61AFEF]/60 bg-[#161B22] font-mono text-base font-bold tracking-tight text-[#61AFEF] shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
            &lt;/&gt;
          </div>
        </div>
      )}

      {performanceTier === 'full' && (
        <div
          ref={scanlineRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="boot-scanline-bar"
        />
      )}

      <div
        ref={stageRef}
        data-testid="agent-cursors-stage"
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 overflow-hidden ${
          showDesktopBoot ? 'z-[65]' : 'z-40'
        } ${inRing ? 'agent-stage-ring' : ''}`}
      >
        {Array.from({ length: agentCount }, (_, idx) => {
          const color = AGENT_COLORS[idx % AGENT_COLORS.length];
          const role = AGENT_ROLES[idx];
          return (
            <div
              key={idx}
              ref={(el) => {
                agentElsRef.current[idx] = el;
              }}
              data-mode="arrow"
              className="agent-cursor"
              style={{ color }}
            >
              <svg className="agent-arrow" viewBox="0 0 17 22">
                <path
                  d="M2 1.5v16l4.4-4 3 7 2.6-1.1-3-6.9h6z"
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
              <svg className="agent-cross" viewBox="0 0 18 18">
                <path
                  d="M9 1v16M1 9h16"
                  stroke="#050506"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                />
                <path
                  d="M9 1v16M1 9h16"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <svg className="agent-ibeam" viewBox="0 0 18 18">
                <path
                  d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15"
                  stroke="#050506"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span className="agent-click-ring" />
              {role && (
                <span className="agent-role-label" style={{ backgroundColor: color }}>
                  {role}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
