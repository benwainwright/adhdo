import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useHomeData } from '#src/useHomeData.ts';
import { useWeekData } from '#src/useWeekData.ts';
import { useWorkload } from '#src/useWorkload.ts';
import { CLEANING, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { LETTER, PLAN } from '#stories/sample-week.ts';
import { stubApi } from '#test/support/stub-api.ts';

const WORKLOAD = {
  tasks: [PASSPORT],
  projects: [SHELVES],
  responsibilities: [CLEANING],
  plan: PLAN,
  fullDays: [],
};

const useAll = () => ({ workload: useWorkload(), home: useHomeData(), week: useWeekData() });

it('waits for everything each page needs, and retries it all together', async () => {
  const api = stubApi({
    'GET /api/tasks': [{ tasks: [PASSPORT] }],
    'GET /api/projects': [{ projects: [SHELVES] }],
    'GET /api/responsibilities': [{ responsibilities: [CLEANING] }],
  });
  const { result } = renderHook(useAll, { wrapper: PrivateCache });
  expect(result.current.workload.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.workload.state.kind).toBe('failed');
    expect(result.current.home.state.kind).toBe('failed');
    expect(result.current.week.state.kind).toBe('failed');
  });
  api.answer('GET /api/plans/latest', [{ plan: PLAN }]);
  api.answer('GET /api/check-ins/latest', [{ checkIn: null }]);
  api.answer('GET /api/tasks/finished', [{ tasks: [LETTER] }]);
  act(() => {
    result.current.home.retry();
    result.current.week.retry();
  });
  await waitFor(() => {
    expect(result.current.workload.state).toEqual({ kind: 'ready', data: WORKLOAD });
    expect(result.current.home.state).toEqual({
      kind: 'ready',
      data: { ...WORKLOAD, checkIn: null },
    });
    expect(result.current.week.state).toEqual({
      kind: 'ready',
      data: { ...WORKLOAD, finished: [LETTER] },
    });
  });
});
