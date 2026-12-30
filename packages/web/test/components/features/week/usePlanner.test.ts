import { act, renderHook } from '@testing-library/react';
import type { WeeklyPlan } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { usePlanner } from '#src/components/features/week/WeekPlan/usePlanner.ts';
import { CLEANING, CLOCK, LOFT, MEASURE, NOVEL, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const renderPlanner = ({ plan, data = WEEK }: { plan?: WeeklyPlan; data?: typeof WEEK } = {}) => {
  const save = vi.fn(() => Promise.resolve());
  const options = { data, week: '2027-01-04', plan, clock: CLOCK, save };
  return { save, ...renderHook(() => usePlanner(options)) };
};

const listIds = (entries: readonly { readonly id: string }[]) =>
  new Set(entries.map(({ id }) => id));

it('starts gently for someone coming back', () => {
  const options = { data: WEEK, week: '2027-01-04', plan: undefined, clock: CLOCK, save: vi.fn() };
  const { result } = renderHook(() => usePlanner({ ...options, usualMode: 'recovery' }));
  expect(result.current.mode).toBe('recovery');
  expect(result.current.chosen).toHaveLength(2);
});

it('offers a stuck task without proposing it', () => {
  const data = { ...WEEK, tasks: [LOFT], projects: [NOVEL], responsibilities: [] };
  const { result } = renderPlanner({ data });
  expect(result.current.chosen.map(({ id }) => id)).not.toContain(LOFT.id);
  const offered = result.current.choices.filter(({ id }) => id === LOFT.id);
  expect(offered).toEqual([
    { kind: 'task', id: LOFT.id, title: 'Clear the loft', text: 'Been here a while' },
  ]);
});

it('proposes a few things, and less for a week of recovering', () => {
  const { result } = renderPlanner();
  expect(result.current.mode).toBe('steady');
  expect(listIds(result.current.chosen)).toEqual(new Set([PASSPORT.id, MEASURE.id, CLEANING.id]));
  act(() => {
    result.current.switchMode('recovery');
  });
  expect(result.current.mode).toBe('recovery');
  expect(result.current.chosen).toHaveLength(2);
  act(() => {
    result.current.switchMode('something else');
  });
  expect(result.current.mode).toBe('steady');
});

it('swaps things in and out, and saves only what was chosen', async () => {
  const { save, result } = renderPlanner();
  act(() => {
    result.current.leaveOut(PASSPORT.id);
  });
  act(() => {
    result.current.leaveOut(MEASURE.id);
  });
  expect(listIds(result.current.choices)).toEqual(new Set([PASSPORT.id, MEASURE.id, SHELVES.id]));
  act(() => {
    result.current.setWanted(SHELVES.id);
    result.current.setReflection(' Mornings went well ');
  });
  act(() => {
    result.current.addWanted();
  });
  expect(result.current.wanted).toBe('');
  await act(() => result.current.submit());
  expect(save).toHaveBeenCalledWith({
    week: '2027-01-04',
    mode: 'steady',
    objectives: [
      { kind: 'responsibility', id: CLEANING.id },
      { kind: 'project', id: SHELVES.id },
    ],
    reflection: 'Mornings went well',
  });
});

it('starts from the approved plan when changing it', () => {
  const { result } = renderPlanner({ plan: { ...PLAN, mode: 'momentum', reflection: 'Good' } });
  expect(result.current).toMatchObject({ mode: 'momentum', reflection: 'Good' });
  expect(result.current.chosen.map(({ title, text }) => [title, text])).toEqual([
    ['Renew passport', ''],
    ['Post the letter', 'Done'],
    ['Build shelves', ''],
  ]);
});

it('stops offering more once the week is full', () => {
  const tasks = Array.from({ length: 13 }, (_item, index) => ({ ...PASSPORT, id: String(index) }));
  const objectives = tasks.slice(0, 12).map(({ id }) => ({ kind: 'task' as const, id }));
  const { result } = renderPlanner({ plan: { ...PLAN, objectives }, data: { ...WEEK, tasks } });
  expect(result.current.choices).toEqual([]);
});
