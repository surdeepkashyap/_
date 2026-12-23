export type TrainingLogLevel = 'OK' | 'INFO' | 'EPOCH' | 'VAL' | 'CKPT' | 'WARN';

export interface TrainingJobSpec {
  id: string;
  script: string;
  label: string;
  model: string;
  dataset: string;
  totalEpochs: number;
  baseLoss: number;
  baseAcc: number;
  lr: string;
  gpuMem: string;
}

export interface TrainingLogSegment {
  text: string;
  tone: 'muted' | 'ok' | 'info' | 'epoch' | 'val' | 'ckpt' | 'warn' | 'library' | 'number' | 'path' | 'plain';
}

export interface TrainingLogEntry {
  id: number;
  timestamp: string;
  level: TrainingLogLevel;
  jobId: string;
  segments: TrainingLogSegment[];
}

export const TRAINING_JOBS: TrainingJobSpec[] = [
  {
    id: 'clinical-bert',
    script: 'train_clinical_bert.py',
    label: 'Clinical BERT NLP',
    model: 'distilbert-clinical-v2',
    dataset: 'patient-triage-48k',
    totalEpochs: 24,
    baseLoss: 0.412,
    baseAcc: 89.4,
    lr: '2.4e-5',
    gpuMem: '11.4/24.0 GiB',
  },
  {
    id: 'resnet50-cv',
    script: 'train_resnet50_onnx.py',
    label: 'ResNet-50 Vision',
    model: 'resnet50-int8-head',
    dataset: 'imagenet-custom-100',
    totalEpochs: 40,
    baseLoss: 0.538,
    baseAcc: 91.2,
    lr: '1.2e-4',
    gpuMem: '14.8/24.0 GiB',
  },
  {
    id: 'rag-rerank',
    script: 'eval_rag_reranker.py',
    label: 'RAG Cross-Encoder',
    model: 'bge-reranker-large',
    dataset: 'arxiv-chunks-24k',
    totalEpochs: 16,
    baseLoss: 0.284,
    baseAcc: 93.8,
    lr: '1.5e-5',
    gpuMem: '9.6/24.0 GiB',
  },
];

export function formatUtcClock(step: number): string {
  const totalSeconds = (9 * 3600 + 42 * 60 + 10 + step * 2) % 86400;
  const hh = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const ss = String(totalSeconds % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function getTrainingJob(jobId: string): TrainingJobSpec {
  return TRAINING_JOBS.find((j) => j.id === jobId) ?? TRAINING_JOBS[0];
}

export function generateTrainingLogEntry(jobId: string, step: number): TrainingLogEntry {
  const job = getTrainingJob(jobId);
  const ts = formatUtcClock(step);
  const epochNum = (step % job.totalEpochs) + 1;
  const epochStr = `${String(epochNum).padStart(2, '0')}/${job.totalEpochs}`;
  const decay = Math.exp(-epochNum * 0.11);
  const jitter = ((step * 37) % 13) * 0.0012;
  const trainLoss = Math.max(0.038, job.baseLoss * decay + jitter).toFixed(4);
  const valLoss = Math.max(0.044, job.baseLoss * decay * 1.07 + jitter * 0.8).toFixed(4);
  const acc = Math.min(98.9, job.baseAcc + (1 - decay) * 6.4 + ((step * 19) % 7) * 0.08).toFixed(2);
  const throughput = (1420 + ((step * 53) % 240)).toString();
  const p95Ms = (36 + ((step * 11) % 9)).toFixed(1);

  if (step === 0) {
    return {
      id: step,
      timestamp: ts,
      level: 'OK',
      jobId: job.id,
      segments: [
        { text: 'systemd[1]: Started ', tone: 'plain' },
        { text: job.script, tone: 'library' },
        { text: ' · ', tone: 'muted' },
        { text: 'CUDA 12.6', tone: 'info' },
        { text: ' · ', tone: 'muted' },
        { text: `vram=${job.gpuMem}`, tone: 'number' },
      ],
    };
  }

  if (step % 7 === 0) {
    return {
      id: step,
      timestamp: ts,
      level: 'CKPT',
      jobId: job.id,
      segments: [
        { text: 'Saved best weights -> ', tone: 'plain' },
        { text: `/var/ml/ckpt/${job.id}-ep${String(epochNum).padStart(2, '0')}.pt`, tone: 'path' },
        { text: ' · ', tone: 'muted' },
        { text: 'val_acc=', tone: 'muted' },
        { text: `${acc}%`, tone: 'number' },
      ],
    };
  }

  if (step % 5 === 0) {
    return {
      id: step,
      timestamp: ts,
      level: 'VAL',
      jobId: job.id,
      segments: [
        { text: `epoch=${epochStr}`, tone: 'epoch' },
        { text: ' · ', tone: 'muted' },
        { text: 'val_loss=', tone: 'muted' },
        { text: valLoss, tone: 'number' },
        { text: ' · ', tone: 'muted' },
        { text: 'f1=', tone: 'muted' },
        { text: `${acc}%`, tone: 'ok' },
        { text: ' · ', tone: 'muted' },
        { text: `p95=${p95Ms}ms`, tone: 'info' },
      ],
    };
  }

  if (step % 6 === 0) {
    return {
      id: step,
      timestamp: ts,
      level: 'INFO',
      jobId: job.id,
      segments: [
        { text: `${job.model}`, tone: 'library' },
        { text: ' · ', tone: 'muted' },
        { text: `dataset=${job.dataset}`, tone: 'path' },
        { text: ' · ', tone: 'muted' },
        { text: `lr=${job.lr}`, tone: 'number' },
        { text: ' · ', tone: 'muted' },
        { text: `${throughput} tok/s`, tone: 'info' },
      ],
    };
  }

  return {
    id: step,
    timestamp: ts,
    level: 'EPOCH',
    jobId: job.id,
    segments: [
      { text: `epoch ${epochStr}`, tone: 'epoch' },
      { text: ' · ', tone: 'muted' },
      { text: 'loss=', tone: 'muted' },
      { text: trainLoss, tone: 'number' },
      { text: ' · ', tone: 'muted' },
      { text: 'acc=', tone: 'muted' },
      { text: `${acc}%`, tone: 'ok' },
      { text: ' · ', tone: 'muted' },
      { text: `grad_norm=0.${42 + (step % 17)}`, tone: 'info' },
    ],
  };
}

export function createInitialTrainingLogs(jobId: string, count = 8): TrainingLogEntry[] {
  const safeCount = Math.max(1, count);
  return Array.from({ length: safeCount }, (_, idx) => generateTrainingLogEntry(jobId, idx));
}

export function appendTrainingLog(
  logs: TrainingLogEntry[],
  jobId: string,
  nextStep: number,
  maxLines = 24
): TrainingLogEntry[] {
  const nextEntry = generateTrainingLogEntry(jobId, nextStep);
  const combined = [...logs, nextEntry];
  if (combined.length <= maxLines) return combined;
  return combined.slice(combined.length - maxLines);
}
