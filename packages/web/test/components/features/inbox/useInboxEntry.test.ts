import { act, renderHook } from '@testing-library/react';
import { projectDetails, taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { useInboxEntry } from '#src/components/features/inbox/InboxList/useInboxEntry.ts';
import { DENTIST } from '#stories/sample-data.ts';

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
    ['Delete', 'none'],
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
