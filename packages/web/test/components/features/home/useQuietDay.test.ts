import { act, renderHook } from '@testing-library/react';
import type { Availability } from '@starter/core';
import { expect, it } from 'bun:test';
import { useQuietDay } from '#src/components/features/home/Today/useQuietDay.ts';

const renderDay = (availability: Availability, hasAnswered = false) =>
  renderHook(() => useQuietDay(availability, hasAnswered)).result;

it.each(['rest', 'busy'] as const)('keeps a %s day quiet until asked not to', (kind) => {
  const result = renderDay({ kind });
  expect(result.current.quiet).toBe(kind);
  act(() => {
    result.current.showAnyway();
  });
  expect(result.current.quiet).toBeUndefined();
});

it.each(['unknown', 'unasked'] as const)('doesn’t assume a day is full when %s', (kind) => {
  expect(renderDay({ kind }).current.quiet).toBeUndefined();
});

it('leaves someone who has already answered to it', () => {
  expect(renderDay({ kind: 'rest' }, true).current.quiet).toBeUndefined();
});
