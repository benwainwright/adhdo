import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useTaskBacklog } from '#src/components/features/tasks/TaskBacklog/useTaskBacklog.ts';
import { CLOCK, GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';

const add = vi.fn((): Promise<'saved' | 'failed'> => Promise.resolve('saved'));

it('keeps waiting and resting tasks apart from the rest', () => {
  const back = { ...GARDEN, id: '1', deferredUntil: '2027-01-04' };
  const tasks = [PASSPORT, PLUMBER, GARDEN, back];
  const { result } = renderHook(() => useTaskBacklog({ tasks, clock: CLOCK, add }));
  expect(result.current.groups).toEqual([
    { name: 'Ready when you are', tasks: [PASSPORT, back] },
    { name: 'Waiting on someone', tasks: [PLUMBER] },
    { name: 'Resting', tasks: [GARDEN] },
  ]);
});

it('keeps the new task open until it is saved or cancelled', async () => {
  const { result } = renderHook(() => useTaskBacklog({ tasks: [], clock: CLOCK, add }));
  const details = taskDetails.parse({ title: 'Read' });
  act(() => {
    result.current.open();
  });
  add.mockResolvedValueOnce('failed');
  await act(() => result.current.save(details));
  expect(result.current.isAdding).toBe(true);
  await act(() => result.current.save(details));
  expect(result.current.isAdding).toBe(false);
  act(() => {
    result.current.open();
  });
  act(() => {
    result.current.leave();
  });
  expect(result.current.isAdding).toBe(false);
});
