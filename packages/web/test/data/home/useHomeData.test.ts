import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useHomeData } from '#src/data/home/useHomeData.ts';
import { stubWorkloadWithoutPlan, WORKLOAD } from '#test/support/stub-workload.ts';

it('waits for the last check-in too, and retries it all together', async () => {
  const api = stubWorkloadWithoutPlan();
  const { result } = renderHook(useHomeData, { wrapper: PrivateCache });
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answerPlan();
  api.answer('GET /api/tasks/finished', [{ tasks: [] }]);
  api.answer('GET /api/check-ins/latest', [{ checkIn: null }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    const data = { ...WORKLOAD, finished: [], checkIn: null };
    expect(result.current.state).toEqual({ kind: 'ready', data });
  });
});
