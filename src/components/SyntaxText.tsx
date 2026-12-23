import { tokenizeSyntaxText, type SyntaxTokenKind } from '../utils/syntaxHighlight';

const TOKEN_CLASSES: Record<SyntaxTokenKind, string> = {
  keyword: 'text-[#C678DD] font-medium',
  library: 'text-[#E5C07B] font-medium',
  function: 'text-[#61AFEF]',
  number: 'text-[#D19A66] font-semibold',
  string: 'text-[#98C379]',
  operator: 'text-[#56B6C2]',
  plain: '',
};

interface SyntaxTextProps {
  text: string;
  className?: string;
}

export function SyntaxText({ text, className = '' }: SyntaxTextProps) {
  const tokens = tokenizeSyntaxText(text);
  return (
    <span className={className}>
      {tokens.map((tok, idx) =>
        tok.kind === 'plain' ? (
          <span key={idx}>{tok.text}</span>
        ) : (
          <span key={idx} className={TOKEN_CLASSES[tok.kind]}>
            {tok.text}
          </span>
        )
      )}
    </span>
  );
}
