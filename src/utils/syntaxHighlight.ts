export type SyntaxTokenKind =
  | 'keyword'
  | 'library'
  | 'function'
  | 'number'
  | 'string'
  | 'operator'
  | 'plain';

export interface SyntaxToken {
  text: string;
  kind: SyntaxTokenKind;
}

const LIBRARY_TERMS = [
  'PyTorch',
  'TensorFlow',
  'Transformers',
  'FastAPI',
  'Docker',
  'ChromaDB',
  'LangChain',
  'Scikit-learn',
  'Streamlit',
  'ONNX Runtime',
  'ONNX',
  'Pandas',
  'ResNet-50',
  'ResNet',
  'BERT',
  'AWS',
  'Git',
  'Python',
  'NLP',
  'MLOps',
  'RAG',
  'CNNs',
  'CNN',
  'LLM',
  'LLMs',
  'KL-divergence',
  'PSI',
  'arXiv',
];

const KEYWORD_TERMS = [
  'machine learning',
  'deep learning',
  'gradient-boosted',
  'real-time',
  'production',
  'inference',
  'fine-tuning',
  'fine-tuned',
  'containerized',
  'retrieval-augmented',
  'human-in-the-loop',
  'shadow-traffic',
  'microservice',
  'microservices',
  'end-to-end',
  'open-source',
  'computer vision',
  'AI/ML',
  'AI',
  'ML',
];

const FUNCTION_TERMS = [
  'predict',
  'classify',
  'monitor',
  'monitoring',
  'escalation',
  'escalations',
  'tracking',
  'forecasting',
  'pipelines',
  'pipeline',
  'architectures',
  'architecture',
  'models',
  'model',
  'APIs',
  'API',
  'deploy',
  'shipped',
  'design',
  'scoring',
  'streaming',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const LIBRARY_PATTERN = LIBRARY_TERMS.map(escapeRegex).join('|');
const KEYWORD_PATTERN = KEYWORD_TERMS.map(escapeRegex).join('|');
const FUNCTION_PATTERN = FUNCTION_TERMS.map(escapeRegex).join('|');

const TOKEN_RE = new RegExp(
  [
    `("[^"]*")`,
    `((?:(?<=^)|(?<=[\\s(\\[=,:]))'[^'\\n]*')`,
    `(\`[^\`]*\`)`,
    `((?:(?<=\\s)|^|\\()\\+?\\d+(?:\\.\\d+)?(?:%|ms|k\\/s|s|\\+|x)?(?=$|[\\s.,:;!?)/]))`,
    `((?:^|\\s)(?:${LIBRARY_PATTERN})(?=\\b|[.,:;!?/)]|$))`,
    `(\\b(?:${KEYWORD_PATTERN})\\b)`,
    `(\\b(?:${FUNCTION_PATTERN})\\b)`,
    `(->|::|=>|\\|\\||&&)`,
  ].join('|'),
  'gi'
);

const LIBRARY_SET = new Set(LIBRARY_TERMS.map((t) => t.toLowerCase()));
const KEYWORD_SET = new Set(KEYWORD_TERMS.map((t) => t.toLowerCase()));
const FUNCTION_SET = new Set(FUNCTION_TERMS.map((t) => t.toLowerCase()));

export function tokenizeSyntaxText(input: string): SyntaxToken[] {
  if (!input) return [];

  const tokens: SyntaxToken[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(TOKEN_RE)) {
    const idx = match.index ?? 0;
    const raw = match[0];

    if (idx > lastIndex) {
      tokens.push({ text: input.slice(lastIndex, idx), kind: 'plain' });
    }

    // Preserve any leading whitespace matched before library token
    const trimmedStart = raw.replace(/^\s+/, '');
    const leadingWs = raw.slice(0, raw.length - trimmedStart.length);
    if (leadingWs) {
      tokens.push({ text: leadingWs, kind: 'plain' });
    }

    const lower = trimmedStart.toLowerCase();
    let kind: SyntaxTokenKind = 'plain';

    if (trimmedStart.startsWith('"') || trimmedStart.startsWith("'") || trimmedStart.startsWith('`')) {
      kind = 'string';
    } else if (/^\+?\d/.test(trimmedStart)) {
      kind = 'number';
    } else if (trimmedStart === '->' || trimmedStart === '::' || trimmedStart === '=>' || trimmedStart === '||' || trimmedStart === '&&') {
      kind = 'operator';
    } else if (LIBRARY_SET.has(lower)) {
      kind = 'library';
    } else if (KEYWORD_SET.has(lower)) {
      kind = 'keyword';
    } else if (FUNCTION_SET.has(lower)) {
      kind = 'function';
    }

    tokens.push({ text: trimmedStart, kind });
    lastIndex = idx + raw.length;
  }

  if (lastIndex < input.length) {
    tokens.push({ text: input.slice(lastIndex), kind: 'plain' });
  }

  return tokens;
}
