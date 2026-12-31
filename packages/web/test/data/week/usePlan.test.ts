import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { usePlan } from '#src/data/week/usePlan.ts';
import { PLAN } from '#stories/sample-week.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('shows the latest plan after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(() => usePlan(), { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/plans/latest', [{ plan: PLAN }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: PLAN });
  });
});
