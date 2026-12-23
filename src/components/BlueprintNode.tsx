import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import {
  computeStaggerDelay,
  computeTypingDurationMs,
  sliceTextSlicesByProgress,
} from '../utils/blueprintSequencer';

type NodePhase = 'idle' | 'drawing' | 'typing' | 'revealing' | 'built';

interface TextEntry {
  node: Text;
  fullText: string;
}

const EXCLUDED_TEXT_PARENTS = new Set([
  'SVG',
  'CANVAS',
  'SCRIPT',
  'STYLE',
  'INPUT',
  'TEXTAREA',
  'SELECT',
]);

function isExcludedTextNode(node: Text, root: HTMLElement): boolean {
  let curr: Node | null = node.parentNode;
  while (curr && curr !== root) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const tag = (curr as Element).tagName.toUpperCase();
      if (EXCLUDED_TEXT_PARENTS.has(tag)) return true;
    }
    curr = curr.parentNode;
  }
  return false;
}

function collectTypeableTextNodes(root: HTMLElement): TextEntry[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const entries: TextEntry[] = [];
  let current = walker.nextNode();
  while (current) {
    const textNode = current as Text;
    const value = textNode.nodeValue ?? '';
    if (
      value.length > 0 &&
      !/^\s*\n\s*$/.test(value) &&
      !isExcludedTextNode(textNode, root)
    ) {
      entries.push({ node: textNode, fullText: value });
    }
    current = walker.nextNode();
  }
  return entries;
}

interface BlueprintNodeProps {
  tag: string;
  order?: number;
  waveTotal?: number;
  waitForBoot?: boolean;
  shape?: 'rect' | 'circle';
  flashYellow?: boolean;
  typeText?: boolean;
  className?: string;
  children: ReactNode;
}

export function BlueprintNode({
  tag,
  order = 0,
  waveTotal = 10,
  waitForBoot = false,
  shape = 'rect',
  flashYellow = false,
  typeText = true,
  className = '',
  children,
}: BlueprintNodeProps) {
  const { buildKey, instant, bootPhase, registerTarget, unregisterTarget } = useBlueprintBuild();
  const nodeId = useId();
  const ref = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const [phase, setPhase] = useState<NodePhase>(instant ? 'built' : 'idle');
  const [yellowPulse, setYellowPulse] = useState(false);

  const bootReady = !waitForBoot || bootPhase !== 'booting';
  const drawnBuildKeyRef = useRef<number>(instant ? buildKey : 0);

  useEffect(() => {
    if (instant) {
      drawnBuildKeyRef.current = buildKey;
      setPhase('built');
      setYellowPulse(false);
      unregisterTarget(nodeId);
      return;
    }

    if (drawnBuildKeyRef.current === buildKey) {
      return;
    }

    setPhase('idle');
    setYellowPulse(false);
    const el = ref.current;
    const contentEl = contentRef.current;
    if (!el || !contentEl) return;

    if (!bootReady) {
      return;
    }

    let triggered = false;
    let startTimer: number | undefined;
    let typeStartTimer: number | undefined;
    let finishTimer: number | undefined;
    let flashTimer: number | undefined;
    let typingRaf = 0;
    let activeEntries: TextEntry[] = [];

    const restoreTypingDom = () => {
      if (typingRaf) {
        window.cancelAnimationFrame(typingRaf);
        typingRaf = 0;
      }
      for (const entry of activeEntries) {
        if (entry.node.nodeValue !== entry.fullText) {
          entry.node.nodeValue = entry.fullText;
        }
      }
      activeEntries = [];
      contentEl.style.minWidth = '';
      contentEl.style.minHeight = '';
      if (caretRef.current) {
        caretRef.current.style.opacity = '0';
      }
    };

    const enterRevealing = () => {
      restoreTypingDom();
      setPhase('revealing');
      if (flashYellow) {
        setYellowPulse(true);
        flashTimer = window.setTimeout(() => setYellowPulse(false), 200);
      }

      // Unmount wireframe completely so no static blue boxes ever remain
      finishTimer = window.setTimeout(() => {
        unregisterTarget(nodeId);
        setPhase('built');
      }, 190);
    };

    const triggerDraw = () => {
      if (triggered) return;
      triggered = true;
      const delay = computeStaggerDelay(order, waveTotal, 460);

      startTimer = window.setTimeout(() => {
        drawnBuildKeyRef.current = buildKey;
        const rect = el.getBoundingClientRect();
        registerTarget({
          id: nodeId,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });

        // Step 1: Drag-draw the blue Paint-style rectangle from top-left to bottom-right
        setPhase('drawing');

        // Step 2: Once box finishes drawing, type out text character-by-character inside it
        typeStartTimer = window.setTimeout(() => {
          if (!typeText) {
            enterRevealing();
            return;
          }

          const entries = collectTypeableTextNodes(contentEl);
          const lengths = entries.map((e) => e.fullText.length);
          const totalChars = lengths.reduce((sum, len) => sum + len, 0);
          const typingDuration = computeTypingDurationMs(totalChars);

          if (entries.length === 0 || typingDuration <= 0) {
            enterRevealing();
            return;
          }

          // Lock laid-out box dimensions before emptying text nodes so box never collapses
          const lockedWidth = contentEl.offsetWidth;
          const lockedHeight = contentEl.offsetHeight;
          if (lockedWidth > 0) contentEl.style.minWidth = `${lockedWidth}px`;
          if (lockedHeight > 0) contentEl.style.minHeight = `${lockedHeight}px`;

          activeEntries = entries;
          for (const entry of activeEntries) {
            entry.node.nodeValue = '';
          }

          setPhase('typing');
          const typingStart = performance.now();

          const stepTyping = (now: number) => {
            const progress = Math.min(1, (now - typingStart) / typingDuration);
            const counts = sliceTextSlicesByProgress(lengths, progress);

            let lastActiveIdx = -1;
            for (let i = 0; i < activeEntries.length; i++) {
              const sliceLen = counts[i];
              const targetText = activeEntries[i].fullText.slice(0, sliceLen);
              if (activeEntries[i].node.nodeValue !== targetText) {
                activeEntries[i].node.nodeValue = targetText;
              }
              if (sliceLen > 0) {
                lastActiveIdx = i;
              }
            }

            const caretEl = caretRef.current;
            if (caretEl) {
              if (lastActiveIdx >= 0 && progress < 1) {
                try {
                  const activeEntry = activeEntries[lastActiveIdx];
                  const charOffset = Math.min(
                    counts[lastActiveIdx],
                    activeEntry.node.nodeValue?.length ?? 0
                  );
                  const range = document.createRange();
                  range.setStart(activeEntry.node, charOffset);
                  range.setEnd(activeEntry.node, charOffset);
                  const caretRect = range.getBoundingClientRect();
                  const hostRect = el.getBoundingClientRect();
                  if (caretRect.height > 0 && hostRect.width > 0) {
                    const x = Math.max(
                      0,
                      Math.min(hostRect.width - 8, caretRect.left - hostRect.left + 2)
                    );
                    const y = Math.max(0, caretRect.top - hostRect.top + caretRect.height * 0.1);
                    const h = Math.max(12, Math.round(caretRect.height * 0.82));
                    caretEl.style.height = `${h}px`;
                    caretEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
                    caretEl.style.opacity = '1';
                  }
                } catch {
                  caretEl.style.opacity = '0';
                }
              } else {
                caretEl.style.opacity = '0';
              }
            }

            if (progress < 1) {
              typingRaf = window.requestAnimationFrame(stepTyping);
            } else {
              enterRevealing();
            }
          };

          typingRaf = window.requestAnimationFrame(stepTyping);
        }, 250);
      }, delay);
    };

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40 && rect.bottom > -40) {
        triggerDraw();
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerDraw();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.02, rootMargin: '40px 0px' }
    );

    observer.observe(el);

    if (checkVisible()) {
      observer.disconnect();
    }

    const onScroll = () => {
      if (!triggered && checkVisible()) {
        observer.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      restoreTypingDom();
      unregisterTarget(nodeId);
      if (startTimer) window.clearTimeout(startTimer);
      if (typeStartTimer) window.clearTimeout(typeStartTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
      if (flashTimer) window.clearTimeout(flashTimer);
    };
  }, [
    buildKey,
    instant,
    bootReady,
    order,
    waveTotal,
    flashYellow,
    typeText,
    nodeId,
    registerTarget,
    unregisterTarget,
  ]);

  const showWireframe = phase === 'drawing' || phase === 'typing' || phase === 'revealing';
  const isCircle = shape === 'circle';
  const showContent = phase === 'typing' || phase === 'revealing' || phase === 'built';

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Corner-to-corner Paint/Figma-style rectangle draw overlay */}
      {showWireframe && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -left-[2px] -top-[2px] z-20 ${
            isCircle ? 'rounded-full' : ''
          } ${
            phase === 'drawing'
              ? 'blueprint-drag-rect border border-[#61AFEF] bg-[#61AFEF]/[0.08] shadow-[0_0_16px_rgba(97,175,239,0.22)]'
              : phase === 'typing'
                ? 'h-[calc(100%+4px)] w-[calc(100%+4px)] border border-[#61AFEF]/75 bg-[#61AFEF]/[0.03] shadow-[0_0_12px_rgba(97,175,239,0.12)]'
                : 'h-[calc(100%+4px)] w-[calc(100%+4px)] border border-[#61AFEF]/50 bg-transparent opacity-0 transition-opacity duration-200'
          }`}
        >
          {/* Top-left HTML Tag Tab */}
          <span
            className={`absolute left-0 top-0 -translate-y-full px-1 py-[1px] font-mono text-[9px] font-semibold leading-none tracking-tight ${
              phase === 'drawing'
                ? 'bg-[#61AFEF] text-[#0D1117]'
                : phase === 'typing'
                  ? 'bg-[#98C379] text-[#0D1117]'
                  : 'bg-[#C678DD] text-[#0D1117]'
            }`}
          >
            &lt;{tag}&gt;
          </span>

          {/* Corner Handles + Moving Bottom-Right Drag Cursor Dot */}
          {!isCircle && (
            <>
              <span className="absolute -left-[2px] -top-[2px] h-1.5 w-1.5 bg-[#61AFEF]" />
              <span className="absolute -right-[2px] -top-[2px] h-1.5 w-1.5 bg-[#61AFEF]" />
              <span className="absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 bg-[#61AFEF]" />
              <span
                className={`absolute -bottom-[3px] -right-[3px] h-2.5 w-2.5 border border-[#0D1117] ${
                  phase === 'typing'
                    ? 'bg-[#98C379] shadow-[0_0_8px_#98C379]'
                    : 'bg-[#E5C07B] shadow-[0_0_8px_#E5C07B]'
                }`}
              />
            </>
          )}
        </div>
      )}

      {/* Live block typing cursor following the character stream */}
      {phase === 'typing' && (
        <span
          ref={caretRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 z-30 w-2 bg-[#61AFEF] shadow-[0_0_8px_rgba(97,175,239,0.9)]"
        />
      )}

      {/* Brief Syntax Highlight Flash */}
      {yellowPulse && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 border border-[#C678DD] bg-[#C678DD]/20 ${
            isCircle ? 'rounded-full' : ''
          }`}
        />
      )}

      <div
        ref={contentRef}
        className={`h-full w-full ${phase === 'typing' ? '' : 'transition-opacity duration-150'} ${
          showContent ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

