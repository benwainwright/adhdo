import type { Suggestion } from '@starter/core';
import { expect, it } from 'bun:test';
import { describeSuggestion } from '#src/components/domain/tasks/describe-suggestion.ts';
import { CLOCK, SHELVES, TAX } from '#stories/sample-data.ts';

const SUGGESTION: Suggestion = {
  id: TAX.id,
  title: TAX.title,
  effort: 'low',
  estimateMinutes: 20,
  reason: 'matters',
  source: { kind: 'task', task: TAX },
};

it('says why something is suggested and what it might take', () => {
  expect(describeSuggestion(SUGGESTION, CLOCK)).toBe(
    'This matters a lot to you · about 20 min, low energy',
  );
  expect(describeSuggestion({ ...SUGGESTION, reason: 'deadline' }, CLOCK)).toMatch(
    /^Deadline Sun 31 Jan, 23:59 · /,
  );
  const step = {
    ...SUGGESTION,
    effort: 'unknown' as const,
    estimateMinutes: null,
    reason: 'next-step' as const,
    source: { kind: 'project' as const, project: SHELVES },
  };
  expect(describeSuggestion(step, CLOCK)).toBe('What’s the next small step?');
});
