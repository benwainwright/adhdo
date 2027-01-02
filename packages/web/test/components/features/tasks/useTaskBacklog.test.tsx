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
  const next = { ...PASSPORT, id: '5', dependsOn: [PASSPORT.id] };
  const tasks = [PASSPORT, lesson, PLUMBER, GARDEN, back, MEASURE, bank, later, next];
  const options = { tasks, clock: CLOCK, add };
  const { result } = renderHook(() => useTaskBacklog(options), { wrapper });
  expect(result.current.groups).toEqual([
    { name: 'Ready when you are', limit: 10, tasks: [PASSPORT, back, MEASURE] },
    { name: 'Waiting on someone', limit: 10, tasks: [PLUMBER] },
    { name: 'Resting', limit: 10, tasks: [GARDEN, bank, later] },
    { name: 'After something else', limit: 0, tasks: [next] },
    { name: 'In a paused project', limit: 10, tasks: [lesson] },
  ]);
});

it('says what a task is part of and what it comes after', () => {
  const step = { ...PASSPORT, id: '6', parentId: GARDEN.id, dependsOn: [PLUMBER.id] };
  const options = { tasks: [GARDEN, PLUMBER, step], clock: CLOCK, add };
  const { result } = renderHook(() => useTaskBacklog(options));
  expect(result.current.describe(step)).toEqual({
    parent: GARDEN,
    link: `After “${PLUMBER.title}”`,
  });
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
