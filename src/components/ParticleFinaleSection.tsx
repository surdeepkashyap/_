import { useEffect, useRef, useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { stepParticleTargets, validateContactForm, type DroneParticle } from '../utils/portfolioLogic';
import { BlueprintNode } from './BlueprintNode';

type MorphShape = 'SURDEEP' | 'HEART' | 'AI / ML' | 'BUILD' | "LET'S TALK";

const MORPH_SEQUENCE: MorphShape[] = ['SURDEEP', 'HEART', 'AI / ML', 'BUILD', "LET'S TALK"];
const PARTICLE_COLORS = ['#FAFAFA', '#F2B705', '#38BDF8', '#FB7185', '#34D399'];
const PARTICLE_COUNT = 540;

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
    const fontSize = Math.min(102, Math.floor(canvasWidth * 0.145));
    ctx.font = `800 ${fontSize}px "Barlow Condensed", sans-serif`;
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

function drawMiniDroneParticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string
) {
  const speed = Math.hypot(vx, vy);
  ctx.fillStyle = color;

  if (speed > 0.35) {
    // Oriented arrowhead drone ship in flight matching 00:26-00:30 of video
    const angle = Math.atan2(vy, vx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(size * 1.7, 0);
    ctx.lineTo(-size * 1.2, -size * 0.95);
    ctx.lineTo(-size * 0.55, 0);
    ctx.lineTo(-size * 1.2, size * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Settled tight triangle/spark formation inside letters
    ctx.fillRect(x - size * 0.5, y - size * 0.5, size * 1.15, size * 1.15);
  }
}

export function ParticleFinaleSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = 680);
    const height = (canvas.height = 210);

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
      size: idx % 5 === 0 ? 2.6 : 2.0,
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
                ? '#FB7185'
                : idx % 3 === 1
                  ? '#F2B705'
                  : '#FAFAFA'
              : PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
        };
      });
    };

    assignTargets(MORPH_SEQUENCE[shapeIndex]);

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.targetX, p.targetY, p.size, p.size);
      }
      return;
    }

    let mouseX = -999;
    let mouseY = -999;
    let mouseActive = false;

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * width;
      mouseY = ((e.clientY - rect.top) / rect.height) * height;
      mouseActive = true;
    };

    const handleLeave = () => {
      mouseActive = false;
    };

    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseleave', handleLeave);

    let frameId = 0;
    const tick = () => {
      particles = stepParticleTargets(particles, mouseX, mouseY, mouseActive);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        drawMiniDroneParticle(ctx, p.x, p.y, p.vx, p.vy, p.size, p.color);
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseleave', handleLeave);
    };
  }, [shapeIndex]);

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

  return (
    <section id="contact" className="mx-auto max-w-[1200px] px-6 pb-16 pt-20">
      {/* Interactive Morphing Drone-Particle Showcase */}
      <div className="flex flex-col items-center pt-6 text-center">
        <div className="w-full max-w-[680px]">
          <canvas
            ref={canvasRef}
            data-testid="particle-morph-canvas"
            onClick={() => setShapeIndex((prev) => (prev + 1) % MORPH_SEQUENCE.length)}
            title="Move cursor across particles or click to morph shape"
            className="h-auto w-full cursor-pointer"
          />
        </div>

        <div className="mt-2 flex items-center gap-2" role="group" aria-label="Particle shape selector">
          {MORPH_SEQUENCE.map((shape, idx) => (
            <button
              key={shape}
              type="button"
              onClick={() => setShapeIndex(idx)}
              aria-label={`Morph particles to ${shape}`}
              aria-pressed={shapeIndex === idx}
              className={`px-2.5 py-1 font-mono text-[11px] transition-colors ${
                shapeIndex === idx
                  ? 'bg-[#F2B705] font-bold text-black'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {shape === 'HEART' ? '♥' : shape}
            </button>
          ))}
        </div>

        <BlueprintNode tag="h2" order={0} waveTotal={5} className="mt-8">
          <h2 className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-7xl">
            GOT SOMETHING TO BUILD?
          </h2>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={5} className="mt-3">
          <p className="max-w-xl text-sm text-zinc-400">
            I take on machine learning engineering builds, custom NLP &amp; RAG systems, and
            applied AI collaborations.
          </p>
        </BlueprintNode>
      </div>

      {/* Direct Contact + Form Grid */}
      <div className="mt-12 grid grid-cols-1 gap-8 border-t border-zinc-800 pt-12 lg:grid-cols-12">
        <BlueprintNode tag="div" order={2} waveTotal={5} className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between border border-zinc-800 bg-[#0B0B0D] p-6">
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-wide text-zinc-100">
                DIRECT CHANNELS
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Prefer a quick email or async note? Reach out directly and share what problem
                you&apos;re solving.
              </p>

              <a
                href="mailto:surdeepkashyapanda@gmail.com"
                className="mt-6 inline-flex items-center gap-2.5 font-mono text-xs text-[#F2B705] transition-colors hover:text-[#facc15]"
              >
                <Mail className="h-4 w-4 shrink-0" />
                surdeepkashyapanda@gmail.com
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-zinc-800 pt-5">
              <a
                href="https://github.com/surdeepkashyap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/surdeep-kashyap-panda-6a735b400"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
              >
                LinkedIn
              </a>
              <a
                href="https://x.com/SurdeepKashyap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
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
            className="border border-zinc-800 bg-[#0B0B0D] p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block font-mono text-xs text-zinc-400">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anika Kumar"
                  aria-invalid={Boolean(errors.name)}
                  className="mt-1.5 w-full border border-zinc-800 bg-[#050505] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#F2B705] focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 font-mono text-xs text-rose-400">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block font-mono text-xs text-zinc-400">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anika@company.com"
                  aria-invalid={Boolean(errors.email)}
                  className="mt-1.5 w-full border border-zinc-800 bg-[#050505] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#F2B705] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 font-mono text-xs text-rose-400">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="contact-message" className="block font-mono text-xs text-zinc-400">
                Project Details *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your ML use case, timeline, and goals..."
                aria-invalid={Boolean(errors.message)}
                className="mt-1.5 w-full border border-zinc-800 bg-[#050505] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#F2B705] focus:outline-none"
              />
              {errors.message && (
                <p className="mt-1 font-mono text-xs text-rose-400">{errors.message}</p>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={submitState === 'submitting'}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#F2B705] px-6 py-3 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#facc15] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {submitState === 'submitting' ? 'Sending...' : 'Send Message'}
              </button>

              {feedback && (
                <p
                  role="status"
                  className={`font-mono text-xs ${
                    submitState === 'success' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </div>
          </form>
        </BlueprintNode>
      </div>
    </section>
  );
}
