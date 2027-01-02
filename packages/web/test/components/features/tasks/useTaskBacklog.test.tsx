import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useTaskBacklog } from '#src/components/features/tasks/TaskBacklog/useTaskBacklog.ts';
import { KnownProjects } from '#src/data/projects/known-projects.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import {
  CLOCK,
  GARDEN,
  MEASURE,
  PASSPORT,
  PLUMBER,
  SHELVES,
  SPANISH,
} from '#stories/sample-data.ts';

const add = vi.fn((): Promise<Outcome> => Promise.resolve('saved'));

const wrapper = ({ children }: { readonly children: ReactNode }) => (
  <KnownProjects value={[SHELVES, SPANISH]}>{children}</KnownProjects>
);

it('keeps waiting, resting and paused tasks apart from the rest', () => {
  const back = { ...GARDEN, id: '1', deferredUntil: '2027-01-04' };
  const lesson = { ...PASSPORT, id: '2', projectId: SPANISH.id };
  const bank = { ...PASSPORT, id: '3', allowedDays: ['friday' as const] };
  const later = { ...PASSPORT, id: '4', hopedFrom: '2027-01-05' };
  const tasks = [PASSPORT, lesson, PLUMBER, GARDEN, back, MEASURE, bank, later];
  const options = { tasks, clock: CLOCK, add };
  const { result } = renderHook(() => useTaskBacklog(options), { wrapper });
  expect(result.current.groups).toEqual([
    { name: 'Ready when you are', tasks: [PASSPORT, back, MEASURE] },
    { name: 'Waiting on someone', tasks: [PLUMBER] },
    { name: 'Resting', tasks: [GARDEN, bank, later] },
    { name: 'In a paused project', tasks: [lesson] },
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
