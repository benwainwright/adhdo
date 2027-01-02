import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import type { SavedAnswer, TodayData } from '#src/components/features/home/Today/today-actions.ts';
import { useMenu } from '#src/components/features/home/Today/useMenu.ts';
import { useMenuSession } from '#src/data/home/useMenuSession.ts';
import { CLEANING, CLOCK, GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';
import { MEDIUM, TODAY, WORK } from '#stories/sample-today.ts';

const DONE_AT = '2027-01-04T08:00:00.000Z';

const succeed = () => Promise.resolve('saved' as const);

const renderMenu = (answer: SavedAnswer = MEDIUM, tasks = WORK.tasks) => {
  const save = vi.fn(succeed);
  const options = {
    answer,
    clock: CLOCK,
    reminded: TODAY.reminded,
    actions: { ...TODAY.actions, answer: save },
  };
  const rendered = renderHook(() =>
    useMenu({ ...options, data: { ...WORK, tasks }, session: useMenuSession() }),
  );
  return { save, ...rendered };
};

const EMPTY_WORK = { finished: [], projects: [], responsibilities: [], checkIn: null };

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
  const options = { clock: CLOCK, reminded: TODAY.reminded, actions: TODAY.actions };
  const data = { ...EMPTY_WORK, tasks: [...others, big] };
  const first: { answer: SavedAnswer } = { answer: MEDIUM };
  const { result, rerender } = renderHook(
    ({ answer }: typeof first) => useMenu({ ...options, answer, data, session: useMenuSession() }),
    { initialProps: first },
  );
  const listIds = () => result.current.menu.map(({ id }) => id);
  expect(listIds()).toEqual(['one', 'two', 'three']);
  rerender({ answer: { ...MEDIUM } });
  expect(listIds()).toEqual(['one', 'two', 'three']);
  rerender({ answer: { ...MEDIUM, id: 'high-check-in', energy: 'high' } });
  expect(listIds()).toContain(big.id);
});

const EVENING = [
  { ...PASSPORT, id: 'bins', estimateMinutes: 10, importance: 'high' as const },
  { ...PASSPORT, id: 'sofa', estimateMinutes: 15 },
  { ...PASSPORT, id: 'plants', estimateMinutes: 2 },
  { ...PASSPORT, id: 'unsized', estimateMinutes: null },
  { ...PASSPORT, id: 'letter', estimateMinutes: 4 },
];

const renderEvening = (minutes: number | null = 15) => {
  const first: { data: TodayData } = { data: { ...EMPTY_WORK, tasks: EVENING } };
  const options = {
    clock: CLOCK,
    reminded: TODAY.reminded,
    actions: TODAY.actions,
    answer: { ...MEDIUM, minutes },
  };
  const { result, rerender } = renderHook(
    ({ data }: typeof first) => useMenu({ ...options, data, session: useMenuSession() }),
    { initialProps: first },
  );
  const finish = (id: string) => {
    const item = result.current.menu.find((each) => each.id === id);
    act(() => {
      result.current.makeHold({ id, estimateMinutes: item?.estimateMinutes ?? null })();
    });
  };
  const show = (...gone: readonly string[]) => {
    rerender({ data: { ...EMPTY_WORK, tasks: EVENING.filter(({ id }) => !gone.includes(id)) } });
  };
  return { result, finish, show, listIds: () => result.current.menu.map(({ id }) => id) };
};

it.each([
  { energy: 'low' as const, count: 1 },
  { energy: 'medium' as const, count: 3 },
])('suggests $count after a long day with $energy energy', ({ energy, count }) => {
  const { result } = renderHook(() =>
    useMenu({
      ...TODAY,
      answer: { ...MEDIUM, energy },
      data: { ...EMPTY_WORK, tasks: EVENING.map((task) => ({ ...task, effort: 'low' })) },
      session: useMenuSession(),
      isLongDay: true,
    }),
  );
  expect(result.current.menu).toHaveLength(count);
});

it('leaves a gap where something was finished, until asked for more', () => {
  const { result, finish, show, listIds } = renderEvening();
  expect(listIds()).toEqual(['bins', 'plants', 'unsized']);
  finish('bins');
  show('bins');
  expect(listIds()).toEqual(['plants', 'unsized']);
  finish('plants');
  finish('unsized');
  show('bins', 'plants', 'unsized');
  expect(result.current).toMatchObject({ menu: [], isAllDone: true, isOutOfIdeas: false });
  act(() => {
    result.current.showMore?.();
  });
  expect(listIds()).toEqual(['sofa', 'letter']);
  expect(result.current.showMore).toBeUndefined();
  finish('sofa');
  show('bins', 'plants', 'unsized', 'sofa');
  expect(listIds()).toEqual(['letter']);
});

it('swaps something for what fits in the time that is left', () => {
  const { result, finish, show, listIds } = renderEvening();
  finish('bins');
  show('bins');
  act(() => {
    result.current.makeSkip('plants')();
  });
  expect(listIds()).toEqual(['unsized', 'letter']);
});

it('leaves a gap when there is no limit on the time', () => {
  const { finish, show, listIds } = renderEvening(null);
  expect(listIds()).toEqual(['bins', 'sofa', 'plants']);
  finish('sofa');
  show('sofa');
  expect(listIds()).toEqual(['bins', 'plants']);
});

it('puts something back when it turns out not to be finished', () => {
  const { finish, show, listIds } = renderEvening();
  finish('plants');
  show('plants');
  expect(listIds()).toEqual(['bins', 'unsized']);
  show();
  expect(listIds()).toEqual(['bins', 'unsized', 'plants']);
});

it('leaves a gap for a responsibility done today', () => {
  const cleaning = { ...CLEANING, estimateMinutes: 10 };
  const start = { ...EMPTY_WORK, tasks: [PASSPORT], responsibilities: [cleaning] };
  const options = {
    clock: CLOCK,
    reminded: TODAY.reminded,
    actions: TODAY.actions,
    answer: MEDIUM,
  };
  const { result, rerender } = renderHook(
    ({ data }: { data: TodayData }) => useMenu({ ...options, data, session: useMenuSession() }),
    { initialProps: { data: start } },
  );
  act(() => {
    result.current.makeHold(cleaning)();
  });
  expect(result.current.menu).toHaveLength(2);
  const done = { ...cleaning, lastDoneOn: '2027-01-04' };
  rerender({ data: { ...start, tasks: [PASSPORT, PLUMBER], responsibilities: [done] } });
  expect(result.current.menu.map(({ id }) => id)).toEqual([PASSPORT.id]);
  expect(result.current.showMore).toBeUndefined();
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

const CHORES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven'].map((id) => ({
  ...PASSPORT,
  id,
}));

interface Day {
  readonly done?: readonly string[];
  readonly answer?: SavedAnswer;
  readonly remindedId?: string | null;
  readonly tasks?: typeof CHORES;
  readonly isLongDay?: boolean;
}

const makeDay = ({ done = [], tasks = CHORES, answer = MEDIUM, ...day }: Day) => ({
  answer,
  isLongDay: day.isLongDay,
  reminded: { ...TODAY.reminded, id: day.remindedId ?? null },
  data: {
    ...EMPTY_WORK,
    tasks: tasks.filter(({ id }) => !done.includes(id)),
    finished: tasks
      .filter(({ id }) => done.includes(id))
      .map((task) => ({ ...task, status: 'completed' as const, finishedAt: DONE_AT })),
  },
});

const renderDay = (first: Day = {}) => {
  const { result, rerender } = renderHook(
    (day: ReturnType<typeof makeDay>) => {
      const session = useMenuSession();
      return {
        session,
        ...useMenu({ clock: CLOCK, actions: TODAY.actions, ...day, session }),
      };
    },
    { initialProps: makeDay(first) },
  );
  return {
    result,
    show: (day: Day) => {
      rerender(makeDay(day));
    },
    askForMore: () => {
      act(() => {
        result.current.showMore?.();
      });
    },
    count: () => result.current.menu.length,
  };
};

it('counts down what was finished anywhere, not only from a suggestion', () => {
  const { result, show, count } = renderDay();
  expect(count()).toBe(3);
  show({ done: ['seven'] });
  expect(count()).toBe(2);
  show({ done: ['seven', 'one', 'six'] });
  expect(result.current).toMatchObject({ menu: [], isAllDone: true });
});

it('takes off what was finished before the list was first opened today', () => {
  expect(renderDay({ done: ['one'] }).count()).toBe(2);
  localStorage.clear();
  expect(renderDay({ done: ['one', 'two', 'three', 'four'] }).count()).toBe(0);
});

it('ignores what was finished on another day, or let go', () => {
  const day = makeDay({ done: ['one', 'two'] });
  const [first, second] = day.data.finished;
  const finished = [
    { ...first!, finishedAt: '2027-01-02T08:00:00.000Z' },
    { ...second!, status: 'archived' as const },
    { ...second!, finishedAt: null },
  ];
  const options = { ...day, clock: CLOCK, actions: TODAY.actions };
  const { result } = renderHook(() =>
    useMenu({ ...options, data: { ...day.data, finished }, session: useMenuSession() }),
  );
  expect(result.current.menu).toHaveLength(3);
});

it('adds two when asked for more, then counts down again', () => {
  const { show, askForMore, count } = renderDay();
  askForMore();
  expect(count()).toBe(5);
  show({ done: ['one'] });
  expect(count()).toBe(4);
  const all = ['one', 'two', 'three', 'four', 'five'];
  show({ done: all });
  expect(count()).toBe(0);
  askForMore();
  expect(count()).toBe(2);
  show({ done: [...all, 'six'] });
  expect(count()).toBe(1);
});

it('does not fill up again when the answer changes', () => {
  const { show, askForMore, count } = renderDay();
  show({ done: ['one'] });
  const answer = { ...MEDIUM, id: 'second-check-in', energy: 'low' as const };
  show({ done: ['one'], answer });
  expect(count()).toBe(2);
  askForMore();
  expect(count()).toBe(4);
  show({ done: ['one', 'two'], answer: { ...MEDIUM, id: 'third-check-in' } });
  expect(count()).toBe(3);
});

it('starts a full list the next day', () => {
  const { show, count } = renderDay();
  show({ done: ['one'] });
  expect(count()).toBe(2);
  const clock = { ...CLOCK, now: new Date(CLOCK.now.getTime() + 86_400_000) };
  const day = makeDay({ done: ['one'], answer: { ...MEDIUM, id: 'next', on: '2027-01-05' } });
  const { result } = renderHook(() =>
    useMenu({ ...day, clock, actions: TODAY.actions, session: useMenuSession() }),
  );
  expect(result.current.menu).toHaveLength(3);
});

it('does not replace the only thing that fitted with what comes after it', () => {
  const [one, two] = CHORES;
  const { result, show, count } = renderDay({ tasks: [one!] });
  expect(count()).toBe(1);
  show({ tasks: [one!, two!], done: ['one'] });
  expect(result.current).toMatchObject({ menu: [], isAllDone: true });
  expect(result.current.showMore).toBeDefined();
});

it('shrinks to one thing for someone worn out, and then stops', () => {
  const answer = { ...MEDIUM, id: 'tired', energy: 'low' as const };
  const { show, count } = renderDay();
  show({ done: ['one'] });
  show({ done: ['one'], answer, isLongDay: true });
  expect(count()).toBe(1);
  show({ done: ['one', 'two'], answer, isLongDay: true });
  expect(count()).toBe(0);
});

it('takes off one for what a reminder suggested', () => {
  const { result, show, count } = renderDay({ remindedId: 'seven' });
  expect(count()).toBe(3);
  act(() => {
    result.current.session.finish(
      { on: '2027-01-04', checkInId: MEDIUM.id },
      { id: 'seven', minutes: 0 },
    );
  });
  show({});
  expect(count()).toBe(3);
  show({ done: ['seven'] });
  expect(count()).toBe(3);
  show({ done: ['seven', 'one'] });
  expect(count()).toBe(2);
});
