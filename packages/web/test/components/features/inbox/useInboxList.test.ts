import { act, renderHook } from '@testing-library/react';
import type { InboxItem, InboxOutcome } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useInboxList } from '#src/components/features/inbox/InboxList/useInboxList.ts';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';

const NOTE: InboxOutcome = { kind: 'note' };

const NEWEST_FIRST = ['fifth', 'fourth', 'third', 'second', 'first'].map((text) => ({
  ...DENTIST,
  id: text,
  text,
}));

const renderList = (start: readonly InboxItem[] = NEWEST_FIRST) => {
  const sort = vi.fn(() => Promise.resolve('saved' as const));
  const { result, rerender } = renderHook(
    ({ items }: { items: readonly InboxItem[] }) => useInboxList(items, sort),
    { initialProps: { items: start } },
  );
  let items = start;
  const change = (next: readonly InboxItem[]) => {
    items = next;
    rerender({ items });
  };
  const readShown = () => result.current.shown.map(({ text }) => text);
  const findFirst = () => {
    const [item] = result.current.shown;
    if (item === undefined) {
      throw new Error('Nothing is showing');
    }
    return item;
  };
  return {
    sort,
    result,
    change,
    readShown,
    skipFirst: () => {
      act(() => {
        result.current.skip(findFirst());
      });
    },
    sortFirst: () => {
      const item = findFirst();
      act(() => {
        void result.current.sort(item, NOTE);
      });
      change(items.filter(({ id }) => id !== item.id));
      return item;
    },
  };
};

it('shows one at a time, oldest first, and stops after three', () => {
  const { sort, result, readShown, skipFirst, sortFirst } = renderList();
  expect(readShown()).toEqual(['first']);
  const first = sortFirst();
  expect(sort).toHaveBeenCalledWith(first, NOTE);
  expect(readShown()).toEqual(['second']);
  skipFirst();
  expect(readShown()).toEqual(['third']);
  expect(result.current.isFinished).toBe(false);
  sortFirst();
  expect(readShown()).toEqual([]);
  expect(result.current.isFinished).toBe(true);
  act(() => {
    result.current.sortMore();
  });
  expect(readShown()).toEqual(['fourth']);
  sortFirst();
  sortFirst();
  expect(readShown()).toEqual(['second']);
  sortFirst();
  expect(result.current).toMatchObject({ shown: [], isFinished: false });
});

it('stops early when everything left has been skipped', () => {
  const { result, readShown, skipFirst } = renderList([DENTIST, BATHROOM]);
  skipFirst();
  skipFirst();
  expect(readShown()).toEqual([]);
  expect(result.current.isFinished).toBe(true);
});

it('brings back an item that was undone, and counts it once', () => {
  const { change, readShown, sortFirst } = renderList();
  sortFirst();
  change(NEWEST_FIRST);
  expect(readShown()).toEqual(['first']);
  sortFirst();
  sortFirst();
  expect(readShown()).toEqual(['third']);
});

it('shows everything when asked, with skipped items last', () => {
  const { result, readShown, skipFirst } = renderList();
  act(() => {
    result.current.toggleAll();
  });
  skipFirst();
  expect(readShown()).toEqual(['second', 'third', 'fourth', 'fifth', 'first']);
  expect(result.current).toMatchObject({ showsAll: true, isFinished: false });
  act(() => {
    result.current.toggleAll();
  });
  expect(readShown()).toEqual(['second']);
});
