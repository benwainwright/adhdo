import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import type { Answer } from '#src/components/features/home/Today/today-actions.ts';
import { useMenu } from '#src/components/features/home/Today/useMenu.ts';
import { useMenuSession } from '#src/useMenuSession.ts';
import { CLOCK, GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';
import { MEDIUM, TODAY, WORK } from '#stories/sample-today.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderMenu = (answer: Answer = MEDIUM, tasks = WORK.tasks) => {
  const save = vi.fn(succeed);
  const options = { answer, clock: CLOCK, actions: { ...TODAY.actions, answer: save } };
  const rendered = renderHook(() =>
    useMenu({ ...options, data: { ...WORK, tasks }, session: useMenuSession() }),
  );
  return { save, ...rendered };
};

const EMPTY_WORK = { projects: [], responsibilities: [], checkIn: null };

it('offers different kinds of thing, leaving real deadlines to their own list', () => {
  const { result } = renderMenu();
  expect(result.current.today).toBe('2027-01-04');
  const titles = new Set(result.current.menu.map(({ title }) => title));
  expect(titles).toEqual(new Set(['Clean the bathroom', 'Measure the alcove', 'Renew passport']));
});

it('does not bring back something that was turned down', () => {
  const { result } = renderMenu();
  act(() => {
    result.current.makeSkip(PASSPORT.id)();
  });
  expect(result.current.menu.map(({ id }) => id)).not.toContain(PASSPORT.id);
});

it.each([
  { energy: 'high', easier: 'medium' },
  { energy: 'medium', easier: 'low' },
] as const)('makes $energy energy easier', ({ energy, easier }) => {
  const { save, result } = renderMenu({ ...MEDIUM, energy });
  result.current.takeEasier?.();
  expect(save).toHaveBeenCalledWith({ ...MEDIUM, energy: easier });
});

it('looks again when the answer changes, and otherwise stays put', () => {
  const big = { ...GARDEN, deferredUntil: null, effort: 'high' as const };
  const others = ['one', 'two', 'three'].map((id) => ({ ...PASSPORT, id, effort: 'low' as const }));
  const options = { clock: CLOCK, actions: TODAY.actions };
  const data = { ...EMPTY_WORK, tasks: [...others, big] };
  const first: { answer: Answer } = { answer: MEDIUM };
  const { result, rerender } = renderHook(
    ({ answer }: typeof first) => useMenu({ ...options, answer, data, session: useMenuSession() }),
    { initialProps: first },
  );
  const listIds = () => result.current.menu.map(({ id }) => id);
  expect(listIds()).toEqual(['one', 'two', 'three']);
  rerender({ answer: { ...MEDIUM } });
  expect(listIds()).toEqual(['one', 'two', 'three']);
  rerender({ answer: { ...MEDIUM, energy: 'high' } });
  expect(listIds()).toContain(big.id);
});

it('has nothing easier than low energy', () => {
  expect(renderMenu({ ...MEDIUM, energy: 'low' }).result.current.takeEasier).toBeUndefined();
});

it('offers to shrink something too big only when nothing else fits', () => {
  const big = { ...GARDEN, deferredUntil: null, effort: 'high' as const };
  const { result } = renderMenu(MEDIUM, [big, PASSPORT]);
  expect(result.current.tooBig).toBeUndefined();
  const options = { ...TODAY, answer: MEDIUM };
  const renderOnly = (task: typeof big | typeof PLUMBER) =>
    renderHook(() => useMenu({ ...options, data: { ...EMPTY_WORK, tasks: [task] } })).result
      .current;
  expect(renderOnly(big)).toMatchObject({ menu: [], tooBig: big });
  expect(renderOnly(PLUMBER).tooBig).toBeUndefined();
});
