import { expect, it } from 'bun:test';
import { describeAnswer } from '#src/components/features/home/Today/describe-answer.ts';

it.each([
  { energy: 'rest', minutes: null, text: 'You’re resting today. That counts.' },
  { energy: 'low', minutes: null, text: 'Low energy today.' },
  { energy: 'medium', minutes: 60, text: 'Medium energy today, with up to 1 h.' },
  { energy: 'high', minutes: 30, text: 'High energy today, with up to 30 min.' },
] as const)('sums up an answer of $energy', ({ text, ...answer }) => {
  expect(describeAnswer(answer)).toBe(text);
});
