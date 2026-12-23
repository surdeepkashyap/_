import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeSyntaxText } from './syntaxHighlight.ts';

test('tokenizeSyntaxText highlights libraries, keywords, metrics, and preserves exact text', () => {
  const input =
    'Real-time sentiment pipeline powered by fine-tuned BERT, wrapped in FastAPI and Docker with +30% lift.';
  const tokens = tokenizeSyntaxText(input);

  assert.equal(
    tokens.map((t) => t.text).join(''),
    input
  );
  assert.ok(tokens.some((t) => t.text === 'BERT' && t.kind === 'library'));
  assert.ok(tokens.some((t) => t.text === 'FastAPI' && t.kind === 'library'));
  assert.ok(tokens.some((t) => t.text === 'Docker' && t.kind === 'library'));
  assert.ok(tokens.some((t) => t.text === 'Real-time' && t.kind === 'keyword'));
  assert.ok(tokens.some((t) => t.text === 'pipeline' && t.kind === 'function'));
  assert.ok(tokens.some((t) => t.text === '+30%' && t.kind === 'number'));
});

test('tokenizeSyntaxText does not treat English contractions or 3D words as strings/numbers', () => {
  const input =
    "I'm an AI/ML Engineer building 3D feature tensors. Whether it's fine-tuning or FastAPI, it works.";
  const tokens = tokenizeSyntaxText(input);

  assert.equal(
    tokens.map((t) => t.text).join(''),
    input
  );
  assert.ok(!tokens.some((t) => t.kind === 'string'));
  assert.ok(!tokens.some((t) => t.text === '3' && t.kind === 'number'));
  assert.ok(tokens.some((t) => t.text === 'AI/ML' && t.kind === 'keyword'));
  assert.ok(tokens.some((t) => t.text === 'FastAPI' && t.kind === 'library'));
});
