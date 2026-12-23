import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import {
  TRAINING_JOBS,
  appendTrainingLog,
  createInitialTrainingLogs,
  getTrainingJob,
  type TrainingLogEntry,
  type TrainingLogLevel,
  type TrainingLogSegment,
} from '../utils/trainingLogs';

const LEVEL_BADGE_CLASS: Record<TrainingLogLevel, string> = {
  OK: 'text-[#4ADE80]',
  INFO: 'text-[#38BDF8]',
  EPOCH: 'text-[#C678DD]',
  VAL: 'text-[#98C379]',
  CKPT: 'text-[#FACC15]',
  WARN: 'text-[#E06C75]',
};

const SEGMENT_TONE_CLASS: Record<TrainingLogSegment['tone'], string> = {
  muted: 'text-[#8B949E]',
  ok: 'text-[#4ADE80] font-semibold',
  info: 'text-[#56B6C2]',
  epoch: 'text-[#C678DD] font-semibold',
  val: 'text-[#98C379]',
  ckpt: 'text-[#FACC15] font-semibold',
  warn: 'text-[#E06C75]',
  library: 'text-[#E5C07B] font-medium',
  number: 'text-[#D19A66] font-semibold',
  path: 'text-[#98C379]',
  plain: 'text-[#E6EDF3]',
};

export function LiveTrainingLogs() {
  const { performanceTier } = useBlueprintBuild();
  const liteMode = performanceTier === 'lite';

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [activeJobId, setActiveJobId] = useState<string>(TRAINING_JOBS[0].id);
  const [isStreaming, setIsStreaming] = useState<boolean>(() => !liteMode && !prefersReducedMotion);
  const [logs, setLogs] = useState<TrainingLogEntry[]>(() =>
    createInitialTrainingLogs(TRAINING_JOBS[0].id, liteMode ? 4 : 7)
  );
  const stepRef = useRef<number>(liteMode ? 4 : 7);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  const activeJob = getTrainingJob(activeJobId);

  const handleSelectJob = (jobId: string) => {
    if (jobId === activeJobId) return;
    const initialCount = liteMode ? 4 : 7;
    stepRef.current = initialCount;
    setActiveJobId(jobId);
    setLogs(createInitialTrainingLogs(jobId, initialCount));
  };

  useEffect(() => {
    if (!isStreaming) return;
    const intervalMs = liteMode ? 1800 : 1350;
    const timer = window.setInterval(() => {
      const nextStep = stepRef.current;
      stepRef.current += 1;
      setLogs((prev) => appendTrainingLog(prev, activeJobId, nextStep, liteMode ? 4 : 18));
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [activeJobId, isStreaming, liteMode]);

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [logs]);

  const visibleLogs = liteMode ? logs.slice(-4) : logs;

  return (
    <div
      data-testid="live-training-logs"
      className="mt-10 border border-[#263040] bg-[#0D1117] font-mono shadow-[0_0_24px_rgba(13,17,23,0.45)]"
    >
      {/* Linux Host & Systemd Titlebar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263040] bg-[#161B22] px-4 py-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#4ADE80]">[ OK ]</span>
          <span className="text-[#E6EDF3]">journalctl -u ml-trainer.service -f</span>
          <span className="hidden text-[#8B949E] md:inline">
            · Linux arch-ml 6.12.6-arch1-1 x86_64
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isStreaming
                ? 'bg-[#22C55E]/15 text-[#4ADE80]'
                : 'bg-[#E5C07B]/15 text-[#E5C07B]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isStreaming ? 'bg-[#4ADE80] animate-pulse' : 'bg-[#E5C07B]'
              }`}
              aria-hidden="true"
            />
            {isStreaming ? 'live' : liteMode ? 'tap to stream' : 'paused'}
          </span>

          <button
            type="button"
            onClick={() => setIsStreaming((prev) => !prev)}
            aria-pressed={isStreaming}
            aria-label={isStreaming ? 'Pause training log stream' : 'Resume training log stream'}
            className="inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 border border-[#263040] bg-[#0D1117] px-3 py-1 text-[11px] font-semibold text-[#61AFEF] transition-colors hover:border-[#61AFEF] hover:text-[#E6EDF3]"
          >
            {isStreaming ? (
              <>
                <Pause className="h-3 w-3" />
                pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                {liteMode ? 'stream' : 'resume'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Model Training Job Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263040] bg-[#11161F] px-4 py-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select training job">
          {TRAINING_JOBS.map((job) => {
            const active = job.id === activeJobId;
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => handleSelectJob(job.id)}
                aria-pressed={active}
                className={`min-h-[36px] touch-manipulation px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-[#61AFEF] font-bold text-[#0D1117]'
                    : 'border border-[#263040] bg-[#0D1117] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
                }`}
              >
                {job.script}
              </button>
            );
          })}
        </div>

        <p className="hidden text-[10px] text-[#8B949E] sm:block">
          <span className="text-[#56B6C2]">model:</span>{' '}
          <span className="text-[#E5C07B]">{activeJob.model}</span>
          <span className="mx-2">·</span>
          <span className="text-[#56B6C2]">vram:</span>{' '}
          <span className="text-[#D19A66]">{activeJob.gpuMem}</span>
        </p>
      </div>

      {/* Scrolling Syntax-Colored Terminal Output */}
      <div
        ref={scrollBoxRef}
        onClick={() => {
          if (liteMode) setIsStreaming((prev) => !prev);
        }}
        role={liteMode ? 'button' : 'log'}
        tabIndex={liteMode ? 0 : undefined}
        onKeyDown={
          liteMode
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsStreaming((prev) => !prev);
                }
              }
            : undefined
        }
        aria-live="polite"
        aria-label="Real-time AI and ML model training terminal logs"
        className={`overflow-x-hidden overflow-y-auto px-4 py-3 text-[11px] leading-relaxed sm:text-xs ${
          liteMode ? 'max-h-[124px] cursor-pointer' : 'h-[168px]'
        }`}
      >
        <div className="space-y-1">
          {visibleLogs.map((entry) => (
            <div key={`${entry.jobId}-${entry.id}`} className="break-words">
              <span className="mr-2 text-[#8B949E] tabular-nums">{entry.timestamp}</span>
              <span className={`mr-2 font-bold ${LEVEL_BADGE_CLASS[entry.level]}`}>
                [{entry.level.padEnd(5, ' ')}]
              </span>
              {entry.segments.map((seg, idx) => (
                <span key={idx} className={SEGMENT_TONE_CLASS[seg.tone]}>
                  {seg.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
