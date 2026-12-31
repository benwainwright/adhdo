import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useTaskDefer } from '#src/components/domain/tasks/TaskDefer/useTaskDefer.ts';
import { PASSPORT } from '#stories/sample-data.ts';

const renderDefer = (task: Partial<typeof PASSPORT>) => {
  const delay = vi.fn();
  const { result } = renderHook(() => useTaskDefer({ ...PASSPORT, ...task }, delay));
  return { delay, result };
};

it('asks nothing the first time something is put off', () => {
  const { delay, result } = renderDefer({});
  expect(result.current.isAsking).toBe(false);
  result.current.defer('2027-01-05');
  expect(delay.mock.calls).toEqual([['2027-01-05']]);
});

it('asks what is in the way after that, and takes no answer for an answer', () => {
  const { delay, result } = renderDefer({ timesDeferred: 1 });
  expect(result.current).toMatchObject({ isAsking: true, reason: '' });
  result.current.defer('2027-01-05');
  act(() => {
    result.current.setReason('dreaded');
  });
  result.current.defer('2027-01-06');
  expect(delay.mock.calls).toEqual([
    ['2027-01-05', null],
    ['2027-01-06', 'dreaded'],
  ]);
});

it('starts from the last answer', () => {
  const { result } = renderDefer({ timesDeferred: 2, obstacle: 'tiring' });
  expect(result.current.reason).toBe('tiring');
});
