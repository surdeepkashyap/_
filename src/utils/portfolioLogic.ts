import type { ProjectCategory, ProjectItem } from '../data/portfolioData';

export interface ContactFormInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface SandboxSimulationResult {
  headline: string;
  metrics: { label: string; value: string }[];
  outputLines: string[];
}

export interface DroneParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  color: string;
  size: number;
}

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory,
  selectedTech: string | null = null
): ProjectItem[] {
  return projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    const matchesTech =
      !selectedTech ||
      project.stack.some((item) => item.toLowerCase() === selectedTech.toLowerCase());
    return matchesCategory && matchesTech;
  });
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!trimmedMessage) {
    errors.message = 'Please share a brief message about your project.';
  } else if (trimmedMessage.length < 10) {
    errors.message = 'Message should be at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function runProjectSandbox(
  projectId: string,
  rawInput: string
): SandboxSimulationResult {
  const input = rawInput.trim();

  if (projectId === 'sentiment-api') {
    const lower = input.toLowerCase();
    const positiveTokens = [
      'fast',
      'great',
      'amazing',
      'clean',
      'helpful',
      'love',
      'resolved',
      'excellent',
      'smooth',
      'remarkably',
    ];
    const negativeTokens = [
      'slow',
      'broken',
      'error',
      'bad',
      'crash',
      'delay',
      'frustrating',
      'fail',
      'issue',
      'bug',
    ];

    let posHits = 0;
    let negHits = 0;
    for (const token of positiveTokens) {
      if (lower.includes(token)) posHits += 1;
    }
    for (const token of negativeTokens) {
      if (lower.includes(token)) negHits += 1;
    }

    const score = posHits - negHits;
    const label = score > 0 ? 'POSITIVE' : score < 0 ? 'NEGATIVE' : 'NEUTRAL';
    const confidence = Math.min(98.4, 72.5 + Math.abs(score) * 8.2).toFixed(1);

    return {
      headline: `Predicted Sentiment: ${label}`,
      metrics: [
        { label: 'Confidence', value: `${confidence}%` },
        { label: 'Model', value: 'BERT-base-uncased' },
        { label: 'Latency', value: '38 ms' },
      ],
      outputLines: [
        `Tokens scanned: ${input ? input.split(/\s+/).length : 0}`,
        `Positive signals: ${posHits} · Negative signals: ${negHits}`,
        `JSON payload: { "label": "${label}", "confidence": ${(Number(confidence) / 100).toFixed(3)} }`,
      ],
    };
  }

  if (projectId === 'healthcare-nlp') {
    const lower = input.toLowerCase();
    const urgentKeywords = ['dizziness', 'chest', 'pain', 'bleeding', 'urgent', 'today', 'severe', 'fever'];
    const hits = urgentKeywords.filter((k) => lower.includes(k));
    const priority = hits.length >= 2 ? 'HIGH PRIORITY' : hits.length === 1 ? 'ELEVATED' : 'ROUTINE';

    return {
      headline: `Clinical Triage Route: ${priority}`,
      metrics: [
        { label: 'Risk Flags', value: String(hits.length) },
        { label: 'PII Scrubbed', value: 'Yes' },
        { label: 'Stream Delay', value: '64 ms' },
      ],
      outputLines: [
        `Matched clinical cues: ${hits.length > 0 ? hits.join(', ') : 'none detected'}`,
        `Recommended queue: ${priority === 'HIGH PRIORITY' ? 'Nurse Escalation Desk (< 15m SLA)' : 'Standard Patient Follow-up'}`,
      ],
    };
  }

  if (projectId === 'rag-chatbot') {
    const q = input.toLowerCase();
    const isDrift = q.includes('drift') || q.includes('monitor');
    const isLatency = q.includes('latency') || q.includes('fast') || q.includes('speed');
    const snippet = isDrift
      ? '[chunk_041 · mlops_runbook.pdf] Feature drift is evaluated every 15 minutes using PSI (> 0.20 triggers shadow retraining).'
      : isLatency
        ? '[chunk_018 · serving_arch.md] Quantized ONNX weights run behind FastAPI workers with p95 latency at 42ms.'
        : '[chunk_009 · overview.md] Documents are split into 512-token chunks with 15% overlap and indexed in ChromaDB.';

    return {
      headline: 'Grounded RAG Retrieval Complete',
      metrics: [
        { label: 'Top Match', value: '0.91 cosine' },
        { label: 'Chunks Retrieved', value: '3' },
        { label: 'Vector Store', value: 'ChromaDB' },
      ],
      outputLines: [
        `Query: "${input || 'Default architecture query'}"`,
        snippet,
        'Citation check: Verified against indexed source context.',
      ],
    };
  }

  if (projectId === 'image-classifier') {
    const presetMap: Record<string, [string, string, string]> = {
      'autonomous-drone-hardware': ['Quadcopter / UAV (96.2%)', 'Embedded Controller (2.4%)', 'Camera Rig (0.9%)'],
      'neural-workstation': ['GPU Workstation (94.8%)', 'Display Monitor (3.1%)', 'Mechanical Keyboard (1.4%)'],
      'medical-imaging': ['Thoracic Scan (97.1%)', 'Contrast Artifact (1.8%)', 'Calibration Marker (0.6%)'],
    };
    const predictions = presetMap[input] ?? [
      'Hardware Prototype (92.4%)',
      'Circuit Board (4.9%)',
      'Sensor Module (1.7%)',
    ];

    return {
      headline: `Top Class: ${predictions[0]}`,
      metrics: [
        { label: 'Backbone', value: 'ResNet-50' },
        { label: 'Input Size', value: '224×224' },
        { label: 'Inference', value: '19 ms' },
      ],
      outputLines: predictions.map((item, idx) => `Rank #${idx + 1}: ${item}`),
    };
  }

  if (projectId === 'mlops-drift-radar') {
    const parsedPsi = Number.parseFloat(input);
    const psi = Number.isFinite(parsedPsi) ? Math.max(0, Math.min(1, parsedPsi)) : 0.24;
    const status = psi >= 0.25 ? 'CRITICAL DRIFT' : psi >= 0.15 ? 'MODERATE SHIFT' : 'HEALTHY';

    return {
      headline: `Distribution Status: ${status}`,
      metrics: [
        { label: 'PSI Score', value: psi.toFixed(2) },
        { label: 'Threshold', value: '0.25' },
        { label: 'Action', value: psi >= 0.25 ? 'Retrain' : 'Monitor' },
      ],
      outputLines: [
        `Evaluated feature drift PSI = ${psi.toFixed(2)} across 12,400 inference samples.`,
        psi >= 0.25
          ? 'Triggering automated shadow pipeline and alerting on-call ML engineer.'
          : 'Feature distributions remain within acceptable production tolerance.',
      ],
    };
  }

  if (projectId === 'edge-vision-tracker') {
    return {
      headline: 'Edge Inference: 61.4 FPS (INT8 Quantized)',
      metrics: [
        { label: 'Speedup', value: '3.4×' },
        { label: 'mAP@0.5', value: '93.8%' },
        { label: 'Runtime', value: 'ONNX Runtime' },
      ],
      outputLines: [
        `Stream profile: ${input || 'edge-stream-1080p'}`,
        'Active tracked IDs: 14 objects · Kalman occlusion recovery: 99.1%',
        'Peak memory footprint: 184 MB VRAM',
      ],
    };
  }

  if (projectId === 'agentic-paper-synth') {
    return {
      headline: 'Extracted 4 Ablation Tables & Benchmark Claims',
      metrics: [
        { label: 'Papers Parsed', value: '12' },
        { label: 'Citation Match', value: '100%' },
        { label: 'Triage Saved', value: '70%' },
      ],
      outputLines: [
        `Topic: "${input || 'Quantized transformer latency'}"`,
        'Key finding: INT8 KV-cache reduces tail p99 latency by 41% with <0.3 perplexity delta.',
      ],
    };
  }

  if (projectId === 'model-serving-gateway') {
    return {
      headline: 'Canary Gate: Healthy · Zero SLA Breaches',
      metrics: [
        { label: 'p99 Latency', value: '46 ms' },
        { label: 'Batch Size', value: '16' },
        { label: 'Error Rate', value: '0.00%' },
      ],
      outputLines: [
        `Rollout profile: ${input || 'canary-v2.4-traffic-15%'}`,
        'Shadow parity agreement: 99.4% · Circuit breaker armed at 85ms.',
      ],
    };
  }

  return {
    headline: 'Forecast Scenario: +30.4% Accuracy Lift',
    metrics: [
      { label: 'Scenario', value: input || 'Baseline' },
      { label: 'RMSE Delta', value: '-28.6%' },
      { label: 'Horizon', value: '14 days' },
    ],
    outputLines: [
      'Ensemble weights: 0.62 LightGBM + 0.38 Temporal Net',
      'Top SHAP drivers: rolling_7d_velocity (+0.41), seasonality_index (+0.29)',
    ],
  };
}

export function stepParticleTargets(
  particles: DroneParticle[],
  mouseX: number,
  mouseY: number,
  mouseActive: boolean
): DroneParticle[] {
  const spring = 0.085;
  const damping = 0.78;
  const repelRadiusSq = 85 * 85;

  return particles.map((p) => {
    let ax = (p.targetX - p.x) * spring;
    let ay = (p.targetY - p.y) * spring;

    if (mouseActive) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.001 && distSq < repelRadiusSq) {
        const dist = Math.sqrt(distSq);
        const force = ((85 - dist) / 85) * 3.8;
        ax += (dx / dist) * force;
        ay += (dy / dist) * force;
      }
    }

    const vx = (p.vx + ax) * damping;
    const vy = (p.vy + ay) * damping;

    return {
      ...p,
      vx,
      vy,
      x: p.x + vx,
      y: p.y + vy,
    };
  });
}
