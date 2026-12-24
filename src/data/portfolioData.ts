export type ProjectCategory = 'All' | 'NLP & LLMs' | 'Computer Vision' | 'MLOps';

export type SchematicKind =
  | 'api-flow'
  | 'vision-grid'
  | 'rag-graph'
  | 'pulse-monitor'
  | 'drift-radar'
  | 'signal-forecast';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  status: string;
  year: string;
  summary: string;
  impact: string;
  stack: string[];
  schematic: SchematicKind;
  repoUrl: string;
  demoLabel: string;
  architectureSteps: string[];
  defaultInput: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
  detail: string;
}

export interface TechCategory {
  label: string;
  items: {
    name: string;
    role: string;
    years: string;
    proficiency: number;
  }[];
}

export interface TestimonialItem {
  initials: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
}

export const HERO_METRICS = [
  { value: '3+', label: 'Years building ML & AI systems' },
  { value: '20+', label: 'Production models & shipped projects' },
  { value: '5+', label: 'Research publications & technical articles' },
  { value: '30%', label: 'Average prediction accuracy lift delivered' },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: '2021',
    title: 'Foundations in Python & Classical ML',
    description: 'Started building predictive models with Scikit-learn, Pandas, and statistical pipelines.',
    detail:
      'Focused on feature engineering, cross-validation discipline, and turning messy tabular datasets into interpretable baselines.',
  },
  {
    year: '2022',
    title: 'Deep Learning & Computer Vision',
    description: 'Trained custom CNNs and ResNet architectures in PyTorch and TensorFlow.',
    detail:
      'Built multi-class image classifiers with data augmentation, transfer learning, and ONNX export for fast CPU inference.',
  },
  {
    year: '2023',
    title: 'Transformers, NLP & FastAPI Microservices',
    description: 'Fine-tuned BERT models and shipped containerized inference APIs on AWS.',
    detail:
      'Designed low-latency FastAPI endpoints backed by Docker, batch tokenization, and automated health checks.',
  },
  {
    year: '2024',
    title: 'RAG Systems & Production LLM Engineering',
    description: 'Architected retrieval-augmented assistants using LangChain and vector databases.',
    detail:
      'Combined hybrid semantic + keyword retrieval with citation grounding to eliminate hallucinated responses on enterprise docs.',
  },
  {
    year: '2025',
    title: 'MLOps, Drift Monitoring & FinTech Scale',
    description: 'Delivered +30% prediction accuracy improvements with continuous evaluation loops.',
    detail:
      'Implemented automated retraining triggers, feature drift dashboards, and shadow-deployment pipelines.',
  },
  {
    year: '2026',
    title: 'Real-Time Healthcare Sentiment Pipeline',
    description: 'Currently engineering streaming clinical NLP triage with sub-100ms inference.',
    detail:
      'Streaming patient feedback classification with calibrated confidence scores and human-in-the-loop escalation.',
  },
];

export const SHIPPED_PROJECTS: ProjectItem[] = [
  {
    id: 'sentiment-api',
    title: 'Sentiment Analyzer API',
    category: 'NLP & LLMs',
    status: 'Production',
    year: '2024',
    summary:
      'Real-time sentiment analysis microservice powered by fine-tuned BERT, wrapped in FastAPI and Docker for horizontal scaling.',
    impact: '42ms p95 inference latency across 10k+ daily requests',
    stack: ['Python', 'PyTorch', 'Transformers', 'FastAPI', 'Docker'],
    schematic: 'api-flow',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Test Sentiment Inference',
    architectureSteps: [
      'Request validation & text normalization in FastAPI',
      'Distilled BERT tokenizer & quantized PyTorch forward pass',
      'Calibrated softmax probabilities + token salience weights',
    ],
    defaultInput:
      'The onboarding flow was remarkably fast and support resolved our deployment issue in minutes.',
  },
  {
    id: 'image-classifier',
    title: 'Image Classifier App',
    category: 'Computer Vision',
    status: 'Shipped',
    year: '2024',
    summary:
      'Deep learning vision application classifying 100+ object categories using a custom fine-tuned ResNet-50 backbone.',
    impact: '94.6% top-5 accuracy with real-time batch visualization',
    stack: ['PyTorch', 'Computer Vision', 'Streamlit', 'Python'],
    schematic: 'vision-grid',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Run Vision Sample',
    architectureSteps: [
      '224x224 center-crop & ImageNet channel normalization',
      'ResNet-50 residual feature extraction & cosine head',
      'Top-K class confidence breakdown with Grad-CAM region score',
    ],
    defaultInput: 'autonomous-drone-hardware',
  },
  {
    id: 'rag-chatbot',
    title: 'RAG Document Chatbot',
    category: 'NLP & LLMs',
    status: 'Shipped',
    year: '2025',
    summary:
      'Retrieval-augmented generation assistant answering grounded questions over custom PDFs and technical docs via ChromaDB.',
    impact: 'Zero-hallucination citations across 2,400+ indexed chunks',
    stack: ['Python', 'LangChain', 'ChromaDB', 'FastAPI'],
    schematic: 'rag-graph',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Query Knowledge Base',
    architectureSteps: [
      'Recursive markdown/PDF chunking with 15% semantic overlap',
      'Dense embedding lookup in ChromaDB + MMR reranking',
      'Grounded response synthesis with inline source references',
    ],
    defaultInput: 'How does the inference pipeline handle model drift?',
  },
  {
    id: 'healthcare-nlp',
    title: 'Healthcare Sentiment Pipeline',
    category: 'NLP & LLMs',
    status: 'Active Build',
    year: '2026',
    summary:
      'Real-time streaming NLP pipeline analyzing clinical and patient feedback to flag urgent care escalations automatically.',
    impact: 'Sub-100ms triage routing with domain-adapted clinical embeddings',
    stack: ['Python', 'Transformers', 'PyTorch', 'MLOps', 'AWS'],
    schematic: 'pulse-monitor',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Simulate Clinical Triage',
    architectureSteps: [
      'Streaming intake queue with PII redaction preprocessing',
      'Multi-head clinical urgency & sentiment classifier',
      'Confidence-gated alert routing to care coordination desk',
    ],
    defaultInput:
      'Patient reports persistent dizziness after dosage change and needs follow-up call today.',
  },
  {
    id: 'mlops-drift-radar',
    title: 'MLOps Drift Radar',
    category: 'MLOps',
    status: 'Production',
    year: '2025',
    summary:
      'Automated feature and prediction drift monitor tracking PSI, KL-divergence, and latency anomalies across live models.',
    impact: 'Caught data schema regressions 6 hours before SLA impact',
    stack: ['Python', 'Scikit-learn', 'Docker', 'AWS', 'MLOps'],
    schematic: 'drift-radar',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Inspect Drift Thresholds',
    architectureSteps: [
      'Sliding-window feature distribution snapshots vs training baseline',
      'Population Stability Index (PSI) & KS-test computation',
      'Automated webhook alerts & shadow retraining trigger',
    ],
    defaultInput: '0.24',
  },
  {
    id: 'fintech-forecast',
    title: 'FinTech Prediction Engine',
    category: 'MLOps',
    status: 'Production',
    year: '2025',
    summary:
      'Gradient-boosted and temporal ensemble forecasting engine engineered for high-throughput financial risk scoring.',
    impact: '+30% lift in prediction accuracy over legacy rule engine',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'TensorFlow', 'Git'],
    schematic: 'signal-forecast',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Run Forecast Scenario',
    architectureSteps: [
      'Leakage-free rolling window feature aggregation in Pandas',
      'Stacked LightGBM + Temporal Neural Net ensemble',
      'SHAP explainability vectors logged per prediction',
    ],
    defaultInput: 'Q4-growth-high-volatility',
  },
  {
    id: 'edge-vision-tracker',
    title: 'Edge Vision Tracker',
    category: 'Computer Vision',
    status: 'Shipped',
    year: '2025',
    summary:
      'Quantized ONNX object detection and multi-frame tracking pipeline running real-time inference at 60 FPS on edge devices.',
    impact: '3.4x speedup after INT8 calibration with < 1% mAP drop',
    stack: ['PyTorch', 'Computer Vision', 'Docker', 'Python'],
    schematic: 'vision-grid',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Simulate Frame Benchmark',
    architectureSteps: [
      'FP32 PyTorch detector exported to ONNX graph',
      'Post-training INT8 static quantization & TensorRT fusion',
      'Kalman-filter trajectory smoothing across occluded frames',
    ],
    defaultInput: 'edge-stream-1080p',
  },
  {
    id: 'agentic-paper-synth',
    title: 'Research Paper Synthesizer',
    category: 'NLP & LLMs',
    status: 'Shipped',
    year: '2026',
    summary:
      'Structured literature extraction workflow comparing ML benchmarks, datasets, and ablation tables across arXiv preprints.',
    impact: 'Reduced weekly paper triage time by 70% across research sprints',
    stack: ['Python', 'LangChain', 'Transformers', 'ChromaDB'],
    schematic: 'rag-graph',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Extract Paper Summary',
    architectureSteps: [
      'LaTeX & PDF table parser preserving metric headers',
      'Cross-encoder reranking over methodology & evaluation sections',
      'Structured JSON comparison matrix with citation links',
    ],
    defaultInput: 'Attention latency scaling in quantized transformers',
  },
  {
    id: 'model-serving-gateway',
    title: 'Model Serving Gateway',
    category: 'MLOps',
    status: 'Production',
    year: '2026',
    summary:
      'Shadow-traffic router and canary rollout proxy dispatching batched GPU inference across versioned FastAPI containers.',
    impact: 'Zero-downtime model promotions with automated p99 latency fallback',
    stack: ['FastAPI', 'PyTorch', 'Docker', 'AWS', 'MLOps'],
    schematic: 'drift-radar',
    repoUrl: 'https://github.com/surdeepkashyap',
    demoLabel: 'Simulate Canary Rollout',
    architectureSteps: [
      'Dynamic batching queue coalescing concurrent inference payloads',
      'Weighted 90/10 canary split with shadow response parity logging',
      'Automated rollback circuit breaker when p99 exceeds 85ms',
    ],
    defaultInput: 'canary-v2.4-traffic-15%',
  },
];

export const TECH_CATEGORIES: TechCategory[] = [
  {
    label: 'ML & Deep Learning',
    items: [
      { name: 'Python', role: 'Primary modeling, data & service language', years: '4+ yrs', proficiency: 96 },
      { name: 'PyTorch', role: 'Custom architectures, vision & fine-tuning', years: '3+ yrs', proficiency: 94 },
      { name: 'TensorFlow', role: 'Production neural pipelines & serving', years: '3 yrs', proficiency: 84 },
      { name: 'Transformers', role: 'BERT, encoder fine-tuning & NLP triage', years: '2+ yrs', proficiency: 90 },
      { name: 'Scikit-learn', role: 'Tabular baselines, calibration & metrics', years: '4+ yrs', proficiency: 92 },
      { name: 'Computer Vision', role: 'ResNet classifiers & spatial pipelines', years: '3 yrs', proficiency: 87 },
      { name: 'LangChain', role: 'RAG orchestration & tool-use workflows', years: '2 yrs', proficiency: 82 },
    ],
  },
  {
    label: 'Backend & MLOps',
    items: [
      { name: 'FastAPI', role: 'Async low-latency inference microservices', years: '3 yrs', proficiency: 91 },
      { name: 'Docker', role: 'Reproducible model training & serving images', years: '3 yrs', proficiency: 86 },
      { name: 'MLOps', role: 'Drift monitoring, CI/CD & model registries', years: '2+ yrs', proficiency: 85 },
      { name: 'AWS', role: 'ECS, S3 model artifacts & GPU inference', years: '2+ yrs', proficiency: 79 },
      { name: 'Streamlit', role: 'Rapid interactive ML demos & inspection tools', years: '3 yrs', proficiency: 83 },
    ],
  },
  {
    label: 'Data & Tooling',
    items: [
      { name: 'Pandas', role: 'Vectorized ETL & rolling time-series features', years: '4+ yrs', proficiency: 93 },
      { name: 'ChromaDB', role: 'Dense vector indexing for RAG retrieval', years: '2 yrs', proficiency: 80 },
      { name: 'Git', role: 'Versioned experiments & collaborative shipping', years: '4+ yrs', proficiency: 90 },
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    initials: 'AK',
    name: 'Anika Kumar',
    role: 'Data Lead',
    organization: 'FinTech Corp',
    quote:
      "Surdeep's ML models gave us a 30% boost in prediction accuracy. His work is rigorous and production-ready.",
  },
  {
    initials: 'RS',
    name: 'Raj Singh',
    role: 'CTO',
    organization: 'HealthAI',
    quote:
      'A true AI expert. He explained complex concepts clearly and delivered the project ahead of schedule.',
  },
  {
    initials: 'LM',
    name: 'Laura Martinez',
    role: 'Product Manager',
    organization: 'ChatFlow',
    quote:
      'Collaborating with Surdeep was a pleasure. His NLP pipeline transformed our customer support system.',
  },
];
