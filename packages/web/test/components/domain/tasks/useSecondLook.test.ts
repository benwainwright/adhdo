import { act, renderHook } from '@testing-library/react';
import type { Task } from '@starter/core';
import { expect, it } from 'bun:test';
import { useSecondLook } from '#src/components/domain/tasks/SecondLook/useSecondLook.ts';
import { CLOCK, LOFT } from '#stories/sample-data.ts';

const ATTIC = { ...LOFT, id: 'attic', title: 'Insulate the attic' };

it('leaves out what is already being suggested', () => {
  const data = { tasks: [LOFT, ATTIC], projects: [], responsibilities: [] };
  const options = { data, clock: CLOCK, most: 1, except: [LOFT.id] };
  const { result } = renderHook(() => useSecondLook(options));
  expect(result.current.items.map(({ id }) => id)).toEqual(['attic']);
});

const renderLook = (tasks: readonly Task[]) =>
  renderHook(
    (current: readonly Task[]) =>
      useSecondLook({
        data: { tasks: current, projects: [], responsibilities: [] },
        clock: CLOCK,
        most: 1,
      }),
    { initialProps: tasks },
  );

it('asks about one thing, and about another only when invited', () => {
  const { result, rerender } = renderLook([LOFT, ATTIC]);
  expect(result.current.items.map(({ id }) => id)).toEqual([LOFT.id]);
  expect(result.current.hasMore).toBe(false);
  rerender([{ ...LOFT, timesDeferred: 0 }, ATTIC]);
  expect(result.current).toMatchObject({ items: [], hasMore: true });
  act(() => {
    result.current.showMore();
  });
  expect(result.current.items.map(({ id }) => id)).toEqual(['attic']);
  rerender([]);
  expect(result.current).toMatchObject({ items: [], hasMore: false });
});
