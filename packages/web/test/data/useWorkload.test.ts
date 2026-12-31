import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useWorkload } from '#src/data/useWorkload.ts';
import { stubWorkloadWithoutPlan, WORKLOAD } from '#test/support/stub-workload.ts';

it('waits for everything there is to do, and retries it all together', async () => {
  const api = stubWorkloadWithoutPlan();
  const { result } = renderHook(useWorkload, { wrapper: PrivateCache });
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answerPlan();
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: WORKLOAD });
  });
});
