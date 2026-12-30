import { useEffect, useRef, useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { stepParticleTargets, validateContactForm, type DroneParticle } from '../utils/portfolioLogic';
import { BlueprintNode } from './BlueprintNode';
import { SyntaxText } from './SyntaxText';

type MorphShape = 'SURDEEP' | 'HEART' | 'AI / ML' | 'BUILD' | "LET'S TALK";

const MORPH_SEQUENCE: MorphShape[] = ['SURDEEP', 'HEART', 'AI / ML', 'BUILD', "LET'S TALK"];
const PARTICLE_COLORS = ['#61AFEF', '#C9D1D9', '#8B949E', '#56B6C2', '#A5B4C8'];
const PARTICLE_COUNT = 520;
const CURSOR_ARROW_PATH_D = 'M0 0v15l4.2-3.8 2.8 6.6 2.4-1-2.8-6.5h5.6z';

function sampleShapeTargets(
  shape: MorphShape,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number }[] {
  const offscreen = document.createElement('canvas');
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = '#ffffff';

  if (shape === 'HEART') {
    const cx = canvasWidth / 2;
    const cy = canvasHeight / 2;
    const scale = Math.min(canvasWidth, canvasHeight) * 0.34;
    ctx.beginPath();
    ctx.moveTo(cx, cy + scale * 0.72);
    ctx.bezierCurveTo(
      cx - scale * 1.15,
      cy + scale * 0.08,
      cx - scale * 0.88,
      cy - scale * 0.92,
      cx,
      cy - scale * 0.32
    );
    ctx.bezierCurveTo(
      cx + scale * 0.88,
      cy - scale * 0.92,
      cx + scale * 1.15,
      cy + scale * 0.08,
      cx,
      cy + scale * 0.72
    );
    ctx.closePath();
    ctx.fill();
  } else {
    const fontSize = Math.min(92, Math.floor(canvasWidth * 0.13));
    ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shape, canvasWidth / 2, canvasHeight / 2 + 2);
  }

  const pixels = ctx.getImageData(0, 0, canvasWidth, canvasHeight).data;
  const points: { x: number; y: number }[] = [];
  const step = 3;

  for (let y = 0; y < canvasHeight; y += step) {
    for (let x = 0; x < canvasWidth; x += step) {
      const alpha = pixels[(y * canvasWidth + x) * 4 + 3];
      if (alpha > 128) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

export function ParticleFinaleSection() {
  const { performanceTier } = useBlueprintBuild();
  const liteMode = performanceTier === 'lite';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const [shapeIndex, setShapeIndex] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setShapeIndex((prev) => (prev + 1) % MORPH_SEQUENCE.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (liteMode) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = 680);
    const height = (canvas.height = 210);
    const arrowPath =
      typeof Path2D !== 'undefined' ? new Path2D(CURSOR_ARROW_PATH_D) : null;

    const drawCursorArrow = (x: number, y: number, scale: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.1;
      if (arrowPath) {
        ctx.fill(arrowPath);
        ctx.stroke(arrowPath);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 15);
        ctx.lineTo(4.2, 11.2);
        ctx.lineTo(7, 17.8);
        ctx.lineTo(9.4, 16.8);
        ctx.lineTo(6.6, 10.3);
        ctx.lineTo(12.2, 10.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let particles: DroneParticle[] = Array.from({ length: PARTICLE_COUNT }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      targetX: width / 2,
      targetY: height / 2,
      color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
      size: 0.44 + (idx % 4) * 0.055,
    }));

    const assignTargets = (shape: MorphShape) => {
      const sampled = sampleShapeTargets(shape, width, height);
      if (sampled.length === 0) return;

      particles = particles.map((p, idx) => {
        const pick = sampled[Math.floor((idx / particles.length) * sampled.length)];
        return {
          ...p,
          targetX: pick.x,
          targetY: pick.y,
          color:
            shape === 'HEART'
              ? idx % 3 === 0
                ? '#E06C75'
                : idx % 3 === 1
                  ? '#C678DD'
                  : '#E5C07B'
              : PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
        };
      });
    };

    assignTargets(MORPH_SEQUENCE[shapeIndex]);

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        drawCursorArrow(p.targetX, p.targetY, p.size, p.color);
      }
      return;
    }

    let mouseX = -999;
    let mouseY = -999;
    let mouseActive = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((clientX - rect.left) / rect.width) * width;
      mouseY = ((clientY - rect.top) / rect.height) * height;
      mouseActive = true;
    };

    const handleMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };
    const handleLeave = () => {
      mouseActive = false;
    };

    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseleave', handleLeave);
    canvas.addEventListener('touchstart', handleTouchMove, { passive: true });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
    canvas.addEventListener('touchend', handleLeave);

    let frameId = 0;
    const tick = () => {
      particles = stepParticleTargets(particles, mouseX, mouseY, mouseActive);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        drawCursorArrow(p.x, p.y, p.size, p.color);
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseleave', handleLeave);
      canvas.removeEventListener('touchstart', handleTouchMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleLeave);
    };
  }, [shapeIndex, liteMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({ name, email, message });
    setErrors(validation.errors);

    if (!validation.valid) {
      setSubmitState('error');
      setFeedback('Please review the highlighted fields before sending.');
      return;
    }

    setSubmitState('submitting');
    setFeedback('');

    try {
      const body = new FormData();
      body.append('name', name.trim());
      body.append('email', email.trim());
      body.append('message', message.trim());

      const response = await fetch('https://formspree.io/f/mojglnog', {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        setSubmitState('success');
        setFeedback('Message sent successfully. I will get back to you shortly.');
        setName('');
        setEmail('');
        setMessage('');
        setErrors({});
      } else {
        setSubmitState('error');
        setFeedback('Unable to reach the contact endpoint right now. Please email surdeepkashyapanda@gmail.com directly.');
      }
    } catch {
      setSubmitState('error');
      setFeedback('Network unavailable in this environment. You can reach me directly at surdeepkashyapanda@gmail.com.');
    }
  };

  const activeShape = MORPH_SEQUENCE[shapeIndex];

  return (
    <section id="contact" className="mx-auto max-w-[1200px] px-4 pb-16 pt-16 sm:px-6 md:pt-20">
      <div className="flex flex-col items-center pt-4 text-center">
        {liteMode ? (
          /* Zero-canvas lightweight touch-interactive Terminal Banner on phones / low-end PCs */
          <div
            onClick={() => setShapeIndex((prev) => (prev + 1) % MORPH_SEQUENCE.length)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              touchStartXRef.current = null;
              if (startX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? startX;
              const delta = endX - startX;
              if (Math.abs(delta) > 36) {
                setShapeIndex((prev) =>
                  delta < 0
                    ? (prev + 1) % MORPH_SEQUENCE.length
                    : (prev + MORPH_SEQUENCE.length - 1) % MORPH_SEQUENCE.length
                );
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Tap or swipe to cycle terminal sign-off banner"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShapeIndex((prev) => (prev + 1) % MORPH_SEQUENCE.length);
              }
            }}
            className="w-full max-w-[680px] touch-pan-y cursor-pointer border border-[#263040] bg-[#11161F] px-4 py-8 font-mono"
          >
            <p className="text-[11px]">
              <span className="text-[#C678DD]">$</span>{' '}
              <span className="text-[#61AFEF]">echo</span>{' '}
              <span className="text-[#98C379]">&quot;{activeShape}&quot;</span>
            </p>
            <p className="mt-3 text-4xl font-extrabold tracking-widest text-[#61AFEF] sm:text-5xl">
              {activeShape === 'HEART' ? <span className="text-[#E06C75]">&lt;3</span> : activeShape}
            </p>
          </div>
        ) : (
          <div className="w-full max-w-[680px]">
            <canvas
              ref={canvasRef}
              data-testid="particle-morph-canvas"
              onClick={() => setShapeIndex((prev) => (prev + 1) % MORPH_SEQUENCE.length)}
              title="Move cursor or finger across particles, or click to morph shape"
              className="h-auto w-full touch-pan-y cursor-pointer"
            />
          </div>
        )}

        <div
          className="mt-3 flex flex-wrap items-center justify-center gap-1.5"
          role="group"
          aria-label="Particle shape selector"
        >
          {MORPH_SEQUENCE.map((shape, idx) => (
            <button
              key={shape}
              type="button"
              onClick={() => setShapeIndex(idx)}
              aria-label={`Morph particles to ${shape}`}
              aria-pressed={shapeIndex === idx}
              className={`min-h-[36px] touch-manipulation px-3 py-1 font-mono text-[11px] transition-colors ${
                shapeIndex === idx
                  ? 'bg-[#61AFEF] font-bold text-[#0D1117]'
                  : 'border border-[#263040] bg-[#11161F] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
              }`}
            >
              {shape === 'HEART' ? '<3' : shape}
            </button>
          ))}
        </div>

        <BlueprintNode tag="h2" order={0} waveTotal={5} className="mt-8">
          <div>
            <p className="font-mono text-xs">
              <span className="text-[#C678DD]">$</span>{' '}
              <span className="text-[#61AFEF]">./contact</span>{' '}
              <span className="text-[#56B6C2]">--new-session</span>
            </p>
            <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-5xl">
              GOT SOMETHING TO BUILD?
            </h2>
          </div>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={5} className="mt-3">
          <p className="max-w-xl font-mono text-xs text-[#D1D9E4] sm:text-sm">
            <SyntaxText text="I take on machine learning engineering builds, custom NLP & RAG systems, and applied AI collaborations." />
          </p>
        </BlueprintNode>
      </div>

      {/* Direct Contact + Form Grid */}
      <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#263040] pt-12 lg:grid-cols-12">
        <BlueprintNode tag="div" order={2} waveTotal={5} className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between border border-[#263040] bg-[#11161F]">
            <div className="flex items-center justify-between border-b border-[#263040] bg-[#161B22] px-4 py-2 font-mono text-[10px]">
              <span className="text-[#E5C07B]">~/.ssh/channels</span>
              <span className="text-[#4ADE80]">-rwx------</span>
            </div>

            <div className="p-6">
              <h3 className="font-mono text-xl font-bold tracking-wide text-[#E6EDF3] sm:text-2xl">
                DIRECT CHANNELS
              </h3>
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#D1D9E4] sm:text-sm">
                <SyntaxText text="Prefer a quick email or async note? Reach out directly and share what problem you're solving." />
              </p>

              <a
                href="mailto:surdeepkashyapanda@gmail.com"
                className="mt-6 inline-flex min-h-[44px] touch-manipulation items-center gap-2.5 break-all font-mono text-xs text-[#98C379] transition-colors hover:text-[#61AFEF]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#61AFEF]" />
                surdeepkashyapanda@gmail.com
              </a>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-[#263040] px-6 py-4">
              <a
                href="https://github.com/surdeepkashyap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] touch-manipulation items-center gap-2 border border-[#263040] bg-[#0D1117] px-3.5 py-2 font-mono text-xs font-medium text-[#E5C07B] transition-colors hover:border-[#61AFEF] hover:text-[#61AFEF]"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/surdeep-kashyap-panda-6a735b400"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] touch-manipulation items-center gap-2 border border-[#263040] bg-[#0D1117] px-3.5 py-2 font-mono text-xs font-medium text-[#61AFEF] transition-colors hover:border-[#98C379] hover:text-[#98C379]"
              >
                LinkedIn
              </a>
              <a
                href="https://x.com/SurdeepKashyap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] touch-manipulation items-center gap-2 border border-[#263040] bg-[#0D1117] px-3.5 py-2 font-mono text-xs font-medium text-[#C678DD] transition-colors hover:border-[#61AFEF] hover:text-[#61AFEF]"
              >
                X / Twitter
              </a>
            </div>
          </div>
        </BlueprintNode>

        <BlueprintNode tag="form" order={3} waveTotal={5} flashYellow className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border border-[#263040] bg-[#11161F]"
          >
            <div className="flex items-center justify-between border-b border-[#263040] bg-[#161B22] px-4 py-2 font-mono text-[10px]">
              <span className="text-[#61AFEF]">./send_message.sh</span>
              <span className="text-[#98C379]">[stdin]</span>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block font-mono text-xs text-[#E5C07B]">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anika Kumar"
                    aria-invalid={Boolean(errors.name)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#263040] bg-[#0D1117] px-3.5 py-2.5 font-mono text-base text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-[#61AFEF] focus:outline-none sm:text-sm"
                  />
                  {errors.name && (
                    <p className="mt-1 font-mono text-xs text-[#E06C75]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-xs text-[#E5C07B]">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="anika@company.com"
                    aria-invalid={Boolean(errors.email)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#263040] bg-[#0D1117] px-3.5 py-2.5 font-mono text-base text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-[#61AFEF] focus:outline-none sm:text-sm"
                  />
                  {errors.email && (
                    <p className="mt-1 font-mono text-xs text-[#E06C75]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="block font-mono text-xs text-[#E5C07B]">
                  Project Details *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your ML use case, timeline, and goals..."
                  aria-invalid={Boolean(errors.message)}
                  className="mt-1.5 w-full border border-[#263040] bg-[#0D1117] px-3.5 py-2.5 font-mono text-base text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-[#61AFEF] focus:outline-none sm:text-sm"
                />
                {errors.message && (
                  <p className="mt-1 font-mono text-xs text-[#E06C75]">{errors.message}</p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  className="inline-flex min-h-[46px] touch-manipulation shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#61AFEF] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0D1117] transition-colors hover:bg-[#79C0FF] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitState === 'submitting' ? 'Transmitting...' : '$ ./send_message'}
                </button>

                {feedback && (
                  <p
                    role="status"
                    className={`font-mono text-xs ${
                      submitState === 'success' ? 'text-[#98C379]' : 'text-[#E06C75]'
                    }`}
                  >
                    {feedback}
                  </p>
                )}
              </div>
            </div>
          </form>
        </BlueprintNode>
      </div>
    </section>
  );
}
