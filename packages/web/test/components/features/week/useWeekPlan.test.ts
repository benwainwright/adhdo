import { act, renderHook } from '@testing-library/react';
import type { WeeklyPlan } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useWeekPlan } from '#src/components/features/week/WeekPlan/useWeekPlan.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const renderPlan = (plan: WeeklyPlan | null) => {
  const savePlan = vi.fn((): Promise<Outcome> => Promise.resolve('failed'));
  const options = { data: { ...WEEK, plan }, clock: CLOCK, savePlan };
  return { savePlan, ...renderHook(() => useWeekPlan(options)) };
};

it.each([
  { what: 'nothing', plan: null },
  { what: 'only an old week', plan: { ...PLAN, week: '2026-12-28' } },
])('asks for a plan when there is $what, with nothing to go back to', ({ plan }) => {
  const { result } = renderPlan(plan);
  expect(result.current).toMatchObject({ week: '2027-01-04', isPlanning: true, entries: [] });
  expect(result.current.leave).toBeUndefined();
});

it('keeps the changes open until they are saved', async () => {
  const { savePlan, result } = renderPlan(PLAN);
  expect(result.current.isPlanning).toBe(false);
  expect(result.current.entries).toHaveLength(3);
  act(() => {
    result.current.open();
  });
  await act(() => result.current.save(PLAN));
  expect(result.current.isPlanning).toBe(true);
  savePlan.mockResolvedValue('saved');
  await act(() => result.current.save(PLAN));
  expect(result.current.isPlanning).toBe(false);
  act(() => {
    result.current.open();
  });
  act(() => {
    result.current.leave?.();
  });
  expect(result.current.isPlanning).toBe(false);
});
