import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useFinishedTasks, useTasks } from '#src/data/tasks/useTasks.ts';
import { PASSPORT } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it.each([
  { name: 'open', useList: useTasks, path: 'GET /api/tasks' },
  { name: 'finished', useList: useFinishedTasks, path: 'GET /api/tasks/finished' },
])('shows $name tasks after retrying a failure', async ({ useList, path }) => {
  const api = stubApi({});
  const { result } = renderHook(useList, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer(path, [{ tasks: [PASSPORT] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [PASSPORT] });
  });
});
