import type { SchematicKind } from '../data/portfolioData';

interface SchematicArtProps {
  kind: SchematicKind;
}

export function SchematicArt({ kind }: SchematicArtProps) {
  if (kind === 'api-flow') {
    return (
      <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
        <rect x="24" y="34" width="64" height="72" rx="2" fill="none" stroke="#61AFEF" strokeWidth="1.5" />
        <line x1="34" y1="52" x2="76" y2="52" stroke="#263040" strokeWidth="2" />
        <line x1="34" y1="64" x2="68" y2="64" stroke="#E5C07B" strokeWidth="2" className="schematic-pulse" />
        <line x1="34" y1="76" x2="72" y2="76" stroke="#263040" strokeWidth="2" />
        <path d="M96 70 H142" stroke="#56B6C2" strokeWidth="1.6" strokeDasharray="4 4" className="schematic-flow" />
        <polygon points="142,66 150,70 142,74" fill="#E5C07B" className="schematic-pulse" />
        <rect x="154" y="42" width="52" height="56" rx="2" fill="#11161F" stroke="#C678DD" strokeWidth="1.5" className="schematic-pulse" />
        <text x="180" y="74" textAnchor="middle" fill="#61AFEF" fontSize="11" fontFamily="monospace">
          BERT
        </text>
        <path d="M210 70 H248" stroke="#56B6C2" strokeWidth="1.6" strokeDasharray="4 4" className="schematic-flow" />
        <rect x="252" y="46" width="44" height="48" rx="2" fill="none" stroke="#98C379" strokeWidth="1.5" />
        <rect x="262" y="58" width="24" height="10" fill="#E5C07B" className="schematic-pulse" />
        <line x1="262" y1="78" x2="286" y2="78" stroke="#263040" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'vision-grid') {
    return (
      <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
        <rect x="34" y="26" width="92" height="88" rx="2" fill="none" stroke="#61AFEF" strokeWidth="1.5" />
        <rect x="48" y="40" width="26" height="26" fill="none" stroke="#E5C07B" strokeWidth="1.5" className="schematic-pulse" />
        <rect x="82" y="40" width="30" height="26" fill="none" stroke="#C678DD" strokeWidth="1" />
        <rect x="48" y="74" width="64" height="26" fill="#11161F" stroke="#263040" strokeWidth="1" />
        <line x1="36" y1="34" x2="124" y2="34" stroke="#61AFEF" strokeWidth="1.5" className="schematic-scan" />
        <path d="M134 70 H176" stroke="#98C379" strokeWidth="1.6" strokeDasharray="4 4" className="schematic-flow" />
        <circle cx="204" cy="48" r="7" fill="#E5C07B" className="schematic-pulse" />
        <circle cx="204" cy="70" r="7" fill="#61AFEF" className="schematic-pulse" style={{ animationDelay: '0.35s' }} />
        <circle cx="204" cy="92" r="7" fill="#C678DD" className="schematic-pulse" style={{ animationDelay: '0.7s' }} />
        <line x1="211" y1="48" x2="248" y2="70" stroke="#263040" strokeWidth="1.5" />
        <line x1="211" y1="70" x2="248" y2="70" stroke="#61AFEF" strokeWidth="1.5" strokeDasharray="4 4" className="schematic-flow" />
        <line x1="211" y1="92" x2="248" y2="70" stroke="#263040" strokeWidth="1.5" />
        <rect x="248" y="52" width="46" height="36" rx="2" fill="#11161F" stroke="#98C379" strokeWidth="1.5" />
        <text x="271" y="74" textAnchor="middle" fill="#E5C07B" fontSize="10" fontFamily="monospace">
          TOP-5
        </text>
      </svg>
    );
  }

  if (kind === 'rag-graph') {
    return (
      <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
        <rect x="30" y="30" width="54" height="24" rx="2" fill="none" stroke="#61AFEF" strokeWidth="1.5" />
        <rect x="30" y="60" width="54" height="24" rx="2" fill="none" stroke="#E5C07B" strokeWidth="1.5" className="schematic-pulse" />
        <rect x="30" y="90" width="54" height="24" rx="2" fill="none" stroke="#98C379" strokeWidth="1.5" />
        <line x1="84" y1="42" x2="146" y2="70" stroke="#263040" strokeWidth="1.5" strokeDasharray="4 4" className="schematic-flow" />
        <line x1="84" y1="72" x2="146" y2="70" stroke="#E5C07B" strokeWidth="1.8" strokeDasharray="4 4" className="schematic-flow" />
        <line x1="84" y1="102" x2="146" y2="70" stroke="#263040" strokeWidth="1.5" strokeDasharray="4 4" className="schematic-flow" />
        <polygon points="166,44 192,70 166,96 140,70" fill="#11161F" stroke="#C678DD" strokeWidth="1.5" className="schematic-pulse" />
        <line x1="192" y1="70" x2="232" y2="70" stroke="#98C379" strokeWidth="1.6" strokeDasharray="4 4" className="schematic-flow" />
        <rect x="232" y="40" width="60" height="60" rx="2" fill="none" stroke="#61AFEF" strokeWidth="1.5" />
        <rect x="242" y="52" width="40" height="10" fill="#E5C07B" className="schematic-pulse" />
        <line x1="242" y1="72" x2="278" y2="72" stroke="#61AFEF" strokeWidth="2" className="schematic-pulse" />
        <line x1="242" y1="84" x2="268" y2="84" stroke="#263040" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'pulse-monitor') {
    return (
      <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
        <rect x="34" y="24" width="252" height="92" rx="2" fill="#0D1117" stroke="#263040" strokeWidth="1.5" />
        <path
          d="M46 74 H98 L112 48 L128 96 L144 62 L158 74 H210 L224 40 L240 90 L254 74 H274"
          fill="none"
          stroke="#263040"
          strokeWidth="1.5"
        />
        <path
          d="M46 74 H98 L112 48 L128 96 L144 62 L158 74 H210 L224 40 L240 90 L254 74 H274"
          fill="none"
          stroke="#98C379"
          strokeWidth="2.2"
          className="schematic-ecg"
        />
        <circle cx="224" cy="40" r="4.5" fill="#E06C75" className="schematic-pulse" />
        <line x1="46" y1="102" x2="112" y2="102" stroke="#61AFEF" strokeWidth="2" className="schematic-pulse" />
        <line x1="124" y1="102" x2="174" y2="102" stroke="#263040" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'drift-radar') {
    return (
      <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
        <path d="M70 110 A90 90 0 0 1 250 110" fill="none" stroke="#263040" strokeWidth="1.5" />
        <path d="M100 110 A60 60 0 0 1 220 110" fill="none" stroke="#61AFEF" strokeWidth="1.5" />
        <path d="M130 110 A30 30 0 0 1 190 110" fill="none" stroke="#263040" strokeWidth="1.5" />
        <line
          x1="160"
          y1="110"
          x2="160"
          y2="24"
          stroke="#E5C07B"
          strokeWidth="2"
          className="schematic-radar-arm"
        />
        <circle cx="160" cy="110" r="4" fill="#98C379" />
        <circle cx="206" cy="64" r="4" fill="#C678DD" className="schematic-pulse" />
        <circle cx="122" cy="76" r="3.5" fill="#E06C75" className="schematic-pulse" style={{ animationDelay: '0.6s' }} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 140" className="h-32 w-full sm:h-36" aria-hidden="true">
      <rect x="44" y="84" width="22" height="32" fill="#263040" className="schematic-bar" />
      <rect x="78" y="68" width="22" height="48" fill="#56B6C2" className="schematic-bar" style={{ animationDelay: '0.2s' }} />
      <rect x="112" y="76" width="22" height="40" fill="#263040" className="schematic-bar" style={{ animationDelay: '0.4s' }} />
      <rect x="146" y="54" width="22" height="62" fill="#98C379" className="schematic-bar" style={{ animationDelay: '0.6s' }} />
      <rect x="180" y="42" width="22" height="74" fill="#61AFEF" className="schematic-bar" style={{ animationDelay: '0.8s' }} />
      <rect x="214" y="30" width="22" height="86" fill="#C678DD" className="schematic-bar" style={{ animationDelay: '1s' }} />
      <rect x="248" y="22" width="22" height="94" fill="#E5C07B" className="schematic-bar" style={{ animationDelay: '1.2s' }} />
      <path
        d="M55 78 L89 60 L123 68 L157 46 L191 34 L225 24 L259 16"
        fill="none"
        stroke="#E6EDF3"
        strokeWidth="1.6"
        strokeDasharray="6 4"
        className="schematic-flow"
      />
    </svg>
  );
}
