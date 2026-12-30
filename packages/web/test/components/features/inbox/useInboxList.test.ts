import { act, renderHook } from '@testing-library/react';
import { projectDetails, taskDetails, type InboxItem, type InboxOutcome } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useInboxEntry } from '#src/components/features/inbox/InboxList/useInboxEntry.ts';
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

const renderEntry = (text = DENTIST.text) => {
  const item = { ...DENTIST, text };
  const sort = vi.fn(() => Promise.resolve('saved' as const));
  const skip = vi.fn();
  return { item, sort, skip, ...renderHook(() => useInboxEntry({ item, sort, skip })) };
};

const NEW_ID = expect.any(String) as unknown;

it.each([
  { label: 'Quick', estimateMinutes: 15, effort: 'low' },
  { label: 'Medium', estimateMinutes: 45, effort: 'medium' },
  { label: 'Big', estimateMinutes: 120, effort: 'high' },
])('saves a $label task with one press', ({ label, estimateMinutes, effort }) => {
  const { item, sort, result } = renderEntry('book dentist\nask about the crown');
  act(() => {
    result.current.sizes.find((size) => size.label === label)?.onPress();
  });
  const task = taskDetails.parse({
    title: 'book dentist',
    notes: item.text,
    estimateMinutes,
    effort,
  });
  expect(sort.mock.calls).toEqual([
    [item, { kind: 'task', task: { ...task, id: NEW_ID } }],
  ] as never);
});

it('sorts an item with one press', () => {
  const { item, sort, skip, result } = renderEntry();
  const panels = [...result.current.actions, ...result.current.aside].map(({ label, onPress }) => {
    act(() => {
      onPress();
    });
    return [label, result.current.panel];
  });
  expect(panels).toEqual([
    ['Keep as a note', 'none'],
    ['Skip for now', 'none'],
    ['Discard', 'none'],
    ['More', 'more'],
  ]);
  expect(sort.mock.calls).toEqual([
    [item, { kind: 'note' }],
    [item, { kind: 'discarded' }],
  ] as never);
  expect(skip).toHaveBeenCalledWith(item);
});

it('offers forms behind one more press', () => {
  const { result } = renderEntry();
  const panels = result.current.more.map(({ label, onPress }) => {
    act(() => {
      onPress();
    });
    return [label, result.current.panel];
  });
  expect(panels).toEqual([
    ['Make it a task with details', 'task'],
    ['Make it a project', 'project'],
    ['Make it a responsibility', 'responsibility'],
  ]);
  act(() => {
    result.current.leave();
  });
  expect(result.current.panel).toBe('none');
});

it('keeps everything that was written, whatever the item becomes', async () => {
  const { item, sort, result } = renderEntry('book dentist\nask about the crown');
  const title = 'book dentist';
  expect(result.current.starts).toEqual({
    task: { title, notes: item.text },
    project: { title, outcome: item.text },
    responsibility: { title },
  });
  expect(renderEntry().result.current.starts.task.notes).toBe('');

  const task = taskDetails.parse(result.current.starts.task);
  await act(() => result.current.saveTask(task));
  expect(sort).toHaveBeenLastCalledWith(item, { kind: 'task', task: { ...task, id: NEW_ID } });

  const project = projectDetails.parse(result.current.starts.project);
  await act(() => result.current.saveProject(project));
  expect(sort).toHaveBeenLastCalledWith(item, {
    kind: 'project',
    project: { ...project, id: NEW_ID },
  });

  const responsibility = {
    title,
    intervalDays: 180,
    estimateMinutes: null,
    effort: 'low',
    lastDoneOn: null,
  } as const;
  await act(() => result.current.saveResponsibility(responsibility));
  expect(sort).toHaveBeenLastCalledWith(item, {
    kind: 'responsibility',
    responsibility: { ...responsibility, id: NEW_ID },
  });
});
