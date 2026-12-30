import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useInboxEntry } from '#src/components/features/inbox/InboxList/useInboxEntry.ts';
import { useInboxList } from '#src/components/features/inbox/InboxList/useInboxList.ts';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';

it('starts with the oldest, and moves a skipped item to the end', () => {
  const { result } = renderHook(() => useInboxList([DENTIST, BATHROOM]));
  expect(result.current.ordered).toEqual([BATHROOM, DENTIST]);
  act(() => {
    result.current.skip(BATHROOM);
  });
  expect(result.current.ordered).toEqual([DENTIST, BATHROOM]);
});

const renderEntry = (text = DENTIST.text) => {
  const item = { ...DENTIST, text };
  const sort = vi.fn(() => Promise.resolve('saved' as const));
  const skip = vi.fn();
  return { item, sort, skip, ...renderHook(() => useInboxEntry({ item, sort, skip })) };
};

it('sorts an item with one press', () => {
  const { item, sort, skip, result } = renderEntry();
  for (const { onPress } of result.current.actions) {
    act(() => {
      onPress();
    });
  }
  expect(sort.mock.calls).toEqual([
    [item, { kind: 'note' }],
    [item, { kind: 'discarded' }],
  ] as never);
  expect(skip).toHaveBeenCalledWith(item);
  expect(result.current.isMakingTask).toBe(true);
  act(() => {
    result.current.leave();
  });
  expect(result.current.isMakingTask).toBe(false);
});

it('keeps everything that was written when it makes a task', async () => {
  const { item, sort, result } = renderEntry('book dentist\nask about the crown');
  expect(result.current.start).toEqual({ title: 'book dentist', notes: item.text });
  expect(renderEntry().result.current.start.notes).toBe('');
  const details = taskDetails.parse(result.current.start);
  await act(() => result.current.saveTask(details));
  expect(sort).toHaveBeenCalledWith(item, {
    kind: 'task',
    task: { ...details, id: expect.any(String) as unknown },
  });
});
