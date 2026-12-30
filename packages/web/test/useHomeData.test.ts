import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useHomeData } from '#src/useHomeData.ts';
import { CLEANING, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('waits for everything it needs, and retries it all together', async () => {
  const api = stubApi({
    'GET /api/tasks': [{ tasks: [PASSPORT] }],
    'GET /api/projects': [{ projects: [SHELVES] }],
    'GET /api/responsibilities': [{ responsibilities: [CLEANING] }],
  });
  const { result } = renderHook(() => useHomeData(), { wrapper: PrivateCache });
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/check-ins/latest', [{ checkIn: null }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({
      kind: 'ready',
      data: {
        tasks: [PASSPORT],
        projects: [SHELVES],
        responsibilities: [CLEANING],
        checkIn: null,
      },
    });
  });
});
