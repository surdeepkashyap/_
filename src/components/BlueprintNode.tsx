import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { formatWireframeDimensions } from '../utils/agentChoreography';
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
  order = 0,
  waveTotal = 10,
  waitForBoot = false,
  shape = 'rect',
  flashYellow = false,
  typeText = true,
  className = '',
  children,
}: BlueprintNodeProps) {
  const {
    buildKey,
    instant,
    bootPhase,
    registerTarget,
    unregisterTarget,
    updateLiveCursor,
    triggerLiveClick,
    clearLiveCursor,
  } = useBlueprintBuild();
  const nodeId = useId();
  const ref = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const wireRef = useRef<HTMLDivElement | null>(null);
  const dimRef = useRef<HTMLSpanElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const [phase, setPhase] = useState<NodePhase>(instant ? 'built' : 'idle');
  const [accentPulse, setAccentPulse] = useState(false);

  const bootReady = !waitForBoot || bootPhase !== 'booting';
  const drawnBuildKeyRef = useRef<number>(instant ? buildKey : 0);

  useEffect(() => {
    if (instant) {
      drawnBuildKeyRef.current = buildKey;
      setPhase('built');
      setAccentPulse(false);
      unregisterTarget(nodeId);
      clearLiveCursor(nodeId);
      return;
    }

    if (drawnBuildKeyRef.current === buildKey) {
      return;
    }

    setPhase('idle');
    setAccentPulse(false);
    const el = ref.current;
    const contentEl = contentRef.current;
    if (!el || !contentEl) return;

    if (!bootReady) {
      return;
    }

    let triggered = false;
    let startTimer: number | undefined;
    let finishTimer: number | undefined;
    let flashTimer: number | undefined;
    let drawRaf = 0;
    let typingRaf = 0;
    let activeEntries: TextEntry[] = [];

    const restoreTypingDom = () => {
      if (drawRaf) {
        window.cancelAnimationFrame(drawRaf);
        drawRaf = 0;
      }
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
      const rect = el.getBoundingClientRect();
      triggerLiveClick(nodeId, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      setPhase('revealing');
      if (flashYellow) {
        setAccentPulse(true);
        flashTimer = window.setTimeout(() => setAccentPulse(false), 180);
      }

      // Fade wireframe cleanly so zero lingering borders remain
      finishTimer = window.setTimeout(() => {
        unregisterTarget(nodeId);
        clearLiveCursor(nodeId);
        setPhase('built');
      }, 210);
    };

    const startTypingPhase = () => {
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

      // Lock laid-out dimensions so box never collapses while characters stream in
      const lockedWidth = contentEl.offsetWidth;
      const lockedHeight = contentEl.offsetHeight;
      if (lockedWidth > 0) contentEl.style.minWidth = `${lockedWidth}px`;
      if (lockedHeight > 0) contentEl.style.minHeight = `${lockedHeight}px`;

      activeEntries = entries;
      for (const entry of activeEntries) {
        entry.node.nodeValue = '';
      }

      const initialRect = el.getBoundingClientRect();
      updateLiveCursor(
        nodeId,
        initialRect.left + 4,
        initialRect.top + Math.min(initialRect.height * 0.5, 16),
        'ibeam'
      );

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
              // Report exact live glyph right edge to DOM ibeam agent cursor
              updateLiveCursor(
                nodeId,
                caretRect.right + 2,
                caretRect.top + caretRect.height * 0.5,
                'ibeam'
              );
              if (caretEl) {
                const x = Math.max(
                  0,
                  Math.min(hostRect.width - 2, caretRect.left - hostRect.left + 1)
                );
                const y = Math.max(0, caretRect.top - hostRect.top + caretRect.height * 0.12);
                const h = Math.max(12, Math.round(caretRect.height * 0.78));
                caretEl.style.height = `${h}px`;
                caretEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
                caretEl.style.opacity = '1';
              }
            }
          } catch {
            if (caretEl) caretEl.style.opacity = '0';
          }
        } else if (caretEl) {
          caretEl.style.opacity = '0';
        }

        if (progress < 1) {
          typingRaf = window.requestAnimationFrame(stepTyping);
        } else {
          enterRevealing();
        }
      };

      typingRaf = window.requestAnimationFrame(stepTyping);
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

        setPhase('drawing');
        const drawStart = performance.now();
        const drawDuration = Math.max(190, Math.min(340, 140 + Math.hypot(rect.width, rect.height) * 0.25));

        const stepDraw = (now: number) => {
          const k = Math.min(1, (now - drawStart) / drawDuration);
          // Smooth cubic ease-out matching reference feel
          const e = 1 - Math.pow(1 - k, 3);
          const curRect = el.getBoundingClientRect();
          const curW = Math.max(10, curRect.width * e);
          const curH = Math.max(10, curRect.height * e);

          // Move real DOM SVG agent crosshair diagonally as wireframe opens
          updateLiveCursor(
            nodeId,
            curRect.left + curW,
            curRect.top + curH,
            'cross'
          );

          const wireEl = wireRef.current;
          if (wireEl) {
            wireEl.style.width = `${Math.round(curW + 2)}px`;
            wireEl.style.height = `${Math.round(curH + 2)}px`;
          }
          const dimEl = dimRef.current;
          if (dimEl) {
            const label = formatWireframeDimensions(curW, curH);
            if (label) {
              dimEl.textContent = label;
              dimEl.style.opacity = '1';
            } else {
              dimEl.style.opacity = '0';
            }
          }

          if (k < 1) {
            drawRaf = window.requestAnimationFrame(stepDraw);
          } else {
            drawRaf = 0;
            startTypingPhase();
          }
        };

        drawRaf = window.requestAnimationFrame(stepDraw);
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
      clearLiveCursor(nodeId);
      if (startTimer) window.clearTimeout(startTimer);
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
    updateLiveCursor,
    triggerLiveClick,
    clearLiveCursor,
  ]);

  const showWireframe = phase === 'drawing' || phase === 'typing' || phase === 'revealing';
  const isCircle = shape === 'circle';
  const showContent = phase === 'typing' || phase === 'revealing' || phase === 'built';

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Reference-style wireframe box with 4 white corner square handles and bottom W × H dimension tag */}
      {showWireframe && (
        <div
          ref={wireRef}
          aria-hidden="true"
          className={`pointer-events-none absolute -left-[1px] -top-[1px] z-20 border border-[#61AFEF] ${
            isCircle ? 'rounded-full' : ''
          } ${
            phase === 'drawing'
              ? 'bg-[#96A0B2]/[0.14]'
              : phase === 'typing'
                ? 'h-[calc(100%+2px)] w-[calc(100%+2px)] bg-[#61AFEF]/[0.06]'
                : 'h-[calc(100%+2px)] w-[calc(100%+2px)] bg-transparent opacity-0 transition-opacity duration-200'
          }`}
        >
          {!isCircle && (
            <>
              <span className="wire-handle -left-[3.5px] -top-[3.5px]" />
              <span className="wire-handle -right-[3.5px] -top-[3.5px]" />
              <span className="wire-handle -bottom-[3.5px] -left-[3.5px]" />
              <span className="wire-handle -bottom-[3.5px] -right-[3.5px]" />
            </>
          )}

          <span
            ref={dimRef}
            style={{ opacity: phase === 'drawing' ? 1 : 0.9 }}
            className="absolute left-1/2 top-[calc(100%+5px)] -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-[#61AFEF] px-[5px] py-[2px] font-mono text-[10px] font-semibold leading-none text-[#0D1117]"
          />
        </div>
      )}

      {/* Subtle crisp vertical typing caret tracking active text edge */}
      {phase === 'typing' && (
        <span
          ref={caretRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 z-30 w-[2px] bg-[#61AFEF]"
        />
      )}

      {/* Brief monochrome accent pulse on completion */}
      {accentPulse && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 border border-[#61AFEF] bg-[#61AFEF]/15 ${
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
