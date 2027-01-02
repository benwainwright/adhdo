import { act, renderHook, waitFor } from '@testing-library/react';
import { taskDetails, type Task, type TaskChange } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useTaskActions } from '#src/data/tasks/useTaskActions.ts';
import { useFinishedTasks, useTasks } from '#src/data/tasks/useTasks.ts';
import { GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';
import { LETTER } from '#stories/sample-week.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ tasks: useTasks(), ...useTaskActions() });
const useFinishedToo = () => ({ finished: useFinishedTasks(), ...useTaskActions() });

const renderTasks = async (answers: Parameters<typeof stubApi>[0] = {}) => {
  const api = stubApi({
    'GET /api/tasks': [{ tasks: [PASSPORT, PLUMBER, GARDEN] }],
    ...answers,
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.tasks.state.kind).toBe('ready');
  });
  return { api, result };
};

const CASES: { task: Task; change: TaskChange; notice: RegExp; reverse: TaskChange }[] = [
  {
    task: PASSPORT,
    change: { kind: 'complete' },
    notice: /^Done/,
    reverse: { kind: 'reopen' },
  },
  { task: PLUMBER, change: { kind: 'archive' }, notice: /^Deleted/, reverse: { kind: 'wait' } },
  {
    task: GARDEN,
    change: { kind: 'wait' },
    notice: /^Marked as waiting/,
    reverse: { kind: 'defer', until: '2027-03-01' },
  },
  { task: PLUMBER, change: { kind: 'reopen' }, notice: /^Back/, reverse: { kind: 'wait' } },
  {
    task: PASSPORT,
    change: { kind: 'defer', until: '2027-01-11' },
    notice: /back on Mon 11 Jan/,
    reverse: { kind: 'reopen' },
  },
  {
    task: PASSPORT,
    change: { kind: 'defer', until: '2027-01-11', obstacle: 'tiring' },
    notice: /back on Mon 11 Jan/,
    reverse: { kind: 'reopen', obstacle: null },
  },
  {
    task: GARDEN,
    change: { kind: 'defer', until: null },
    notice: /^Back/,
    reverse: { kind: 'defer', until: '2027-03-01' },
  },
  {
    task: { ...PASSPORT, status: 'completed' },
    change: { kind: 'reopen' },
    notice: /^Back/,
    reverse: { kind: 'complete' },
  },
  {
    task: { ...PASSPORT, status: 'archived' },
    change: { kind: 'reopen' },
    notice: /^Back/,
    reverse: { kind: 'archive' },
  },
];

it.each(CASES)('can undo $change.kind on a task that is $task.status', async (example) => {
  const { api, result } = await renderTasks({
    [`POST /api/tasks/${example.task.id}/changes`]: [example.task],
  });
  await act(() => result.current.actions.update(example.task, example.change));
  expect(result.current.notice.text).toMatch(example.notice);
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(readSent(api, 'POST')).toEqual([example.change, example.reverse]);
  });
});

it('keeps a task that still matters, with nothing to undo', async () => {
  const { api, result } = await renderTasks({
    [`POST /api/tasks/${PASSPORT.id}/changes`]: [PASSPORT],
  });
  await act(() => result.current.actions.update(PASSPORT, { kind: 'keep' }));
  expect(readSent(api, 'POST')).toEqual([{ kind: 'keep' }]);
  expect(result.current.notice.text).toMatch(/\S/);
  expect(result.current.notice.undo).toBeUndefined();
});

it.each([
  { obstacle: 'tiring', text: /more energy/ },
  { obstacle: 'no-time', text: /good while free/ },
  { obstacle: 'dreaded', text: /on its own/ },
  { obstacle: 'unclear', text: /back among your suggestions/ },
] as const)('says when something will come up that is $obstacle', async ({ obstacle, text }) => {
  const { result } = await renderTasks({
    [`POST /api/tasks/${PASSPORT.id}/changes`]: [PASSPORT],
  });
  await act(() => result.current.actions.update(PASSPORT, { kind: 'keep', obstacle }));
  expect(result.current.notice.text).toMatch(text);
});

it('goes on waiting without calling it a suggestion', async () => {
  const { result } = await renderTasks({
    [`POST /api/tasks/${PLUMBER.id}/changes`]: [PLUMBER],
  });
  await act(() => result.current.actions.update(PLUMBER, { kind: 'keep' }));
  expect(result.current.notice.text).toBe('No rush. It’ll come up again in a couple of weeks.');
});

it('shows a change at once, and puts it back if it couldn’t be saved', async () => {
  const { api, result } = await renderTasks();
  const request = Promise.withResolvers<Response>();
  api.fetch.mockImplementationOnce(() => request.promise);
  let saving: Promise<string> | undefined;
  act(() => {
    saving = result.current.actions.update(PASSPORT, { kind: 'complete' });
  });
  await waitFor(() => {
    expect(result.current.tasks.state).toEqual({ kind: 'ready', data: [PLUMBER, GARDEN] });
  });
  await act(async () => {
    request.resolve(Response.json({}, { status: 500 }));
    expect(await saving).toBe('failed');
  });
  expect(result.current.tasks.state).toMatchObject({ data: [PASSPORT, PLUMBER, GARDEN] });
  expect(result.current.notice.text).toMatch(/^Couldn’t save/);
  expect(result.current.notice.undo).toBeUndefined();
});

it.each([
  { kind: 'complete', status: 'completed' },
  { kind: 'archive', status: 'archived' },
] as const)('lists a task as finished at once after $kind', async ({ kind, status }) => {
  const api = stubApi({
    'GET /api/tasks': [{ tasks: [PASSPORT] }],
    'GET /api/tasks/finished': [{ tasks: [LETTER] }],
  });
  const { result } = renderHook(useFinishedToo, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.finished.state).toEqual({ kind: 'ready', data: [LETTER] });
  });
  api.fetch.mockImplementationOnce(() => Promise.withResolvers<Response>().promise);
  act(() => {
    void result.current.actions.update(PASSPORT, { kind });
  });
  await waitFor(() => {
    const data = [{ id: PASSPORT.id, status }, { id: LETTER.id }];
    expect(result.current.finished.state).toMatchObject({ data });
  });
});

it('breaks a task down into steps', async () => {
  const { api, result } = await renderTasks({
    [`POST /api/tasks/${PASSPORT.id}/steps`]: [{ tasks: [] }, 201],
  });
  await act(() => result.current.actions.split(PASSPORT, ['Find the form', 'Print it']));
  expect(result.current.notice.text).toMatch(/^Broken down/);
  const id = expect.any(String) as unknown;
  const steps = [
    { id, title: 'Find the form' },
    { id, title: 'Print it' },
  ];
  expect(readSent(api, 'POST')).toEqual([{ steps }]);
  await act(() => result.current.actions.start(PASSPORT, 'Find a pen'));
  expect(result.current.notice.text).toMatch(/^That’s a start/);
  const first = { steps: [{ id, title: 'Find a pen', estimateMinutes: 10 }] };
  expect(readSent(api, 'POST')).toEqual([{ steps }, first]);
});

it('sends the same steps again when an answer was lost', async () => {
  const { api, result } = await renderTasks();
  const splitTwice = async () => {
    await act(() => result.current.actions.split(PASSPORT, ['Find a pen', 'Find a pen']));
    await act(() => result.current.actions.start(PASSPORT, 'Find a pen'));
  };
  await splitTwice();
  api.answer(`POST /api/tasks/${PASSPORT.id}/steps`, [{ tasks: [] }, 201]);
  await splitTwice();
  const [split, start, splitAgain, startAgain] = readSent(api, 'POST');
  expect(splitAgain).toEqual(split);
  expect(startAgain).toEqual(start);
  const { steps } = split as { steps: { id: string }[] };
  expect(new Set(steps.map(({ id }) => id)).size).toBe(2);
});

it('adds the same task again when an answer was lost', async () => {
  const { api, result } = await renderTasks();
  const details = taskDetails.parse({ title: 'Renew both passports' });
  await act(() => result.current.add(details));
  api.answer('POST /api/tasks', [PASSPORT, 201]);
  await act(() => result.current.add(details));
  const [first, again] = readSent(api, 'POST');
  expect(again).toEqual(first);
});

it('edits and adds tasks', async () => {
  const { api, result } = await renderTasks({
    [`PUT /api/tasks/${PASSPORT.id}`]: [PASSPORT],
    'POST /api/tasks': [{ error: 'That ID is taken' }, 409],
  });
  const details = taskDetails.parse({ title: 'Renew both passports' });
  await act(() => result.current.actions.save(PASSPORT, details));
  expect(result.current.notice.text).toBe('Saved.');
  await act(async () => {
    expect(await result.current.add(details)).toBe('failed');
  });
  api.answer('POST /api/tasks', [PASSPORT, 201]);
  await act(() => result.current.add(details));
  expect(result.current.notice.text).toBe('Added to your tasks.');
  expect(readSent(api, 'PUT')).toEqual([details]);
});
