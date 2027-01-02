import { act, renderHook } from '@testing-library/react';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter, useLocation } from 'react-router';
import { useInboxEntry } from '#src/components/features/inbox/InboxList/useInboxEntry.ts';
import { DENTIST } from '#stories/sample-data.ts';

const renderEntry = (text = DENTIST.text) => {
  const item = { ...DENTIST, text };
  const sort = vi.fn(() => Promise.resolve('saved' as const));
  const skip = vi.fn();
  const rendered = renderHook(
    () => ({ ...useInboxEntry({ item, sort, skip }), place: useLocation() }),
    { wrapper: MemoryRouter },
  );
  const choose = (wanted: string) => {
    const { menu, actions, sizes } = rendered.result.current;
    act(() => {
      [...menu, ...actions, ...sizes].find(({ label }) => label === wanted)?.onPress();
    });
  };
  return { item, sort, skip, choose, ...rendered };
};

const NEW_ID = expect.any(String) as unknown;
const LONG = 'book dentist\nask about the crown';

it.each([
  { label: 'Quick', estimateMinutes: 15, effort: 'low' },
  { label: 'Medium', estimateMinutes: 45, effort: 'medium' },
  { label: 'Big', estimateMinutes: 120, effort: 'high' },
])('saves a $label task with one press', ({ label, estimateMinutes, effort }) => {
  const { item, sort, choose } = renderEntry(LONG);
  choose(label);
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
  const { item, sort, skip, choose } = renderEntry();
  for (const label of ['Keep as a note', 'Skip for now', 'Delete']) {
    choose(label);
  }
  expect(sort.mock.calls).toEqual([
    [item, { kind: 'note' }],
    [item, { kind: 'discarded' }],
  ] as never);
  expect(skip).toHaveBeenCalledWith(item);
});

it.each([
  { label: 'Make it a task with details', path: '/tasks/new', rest: 'notes' },
  { label: 'Make it a project', path: '/projects/new', rest: 'outcome' },
])('carries everything that was written with "$label"', ({ label, path, rest }) => {
  const { item, choose, result } = renderEntry(LONG);
  choose(label);
  expect(result.current.place).toMatchObject({
    pathname: path,
    state: { title: 'book dentist', [rest]: item.text, inboxId: item.id },
  });
});

it('has nothing more to carry than a short title', () => {
  const { choose, result } = renderEntry();
  choose('Make it a task with details');
  expect(result.current.place.state).toMatchObject({ title: 'book dentist', notes: '' });
});

it('turns an item into a responsibility', async () => {
  const { item, sort, choose, result } = renderEntry();
  choose('Make it a responsibility');
  expect(result.current).toMatchObject({
    panel: 'responsibility',
    start: { title: 'book dentist' },
  });
  const responsibility = {
    title: 'book dentist',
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
  act(() => {
    result.current.leave();
  });
  expect(result.current.panel).toBe('none');
});
