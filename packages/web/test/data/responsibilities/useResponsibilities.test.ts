import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useResponsibilities } from '#src/data/responsibilities/useResponsibilities.ts';
import { PLANTS } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('shows responsibilities after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useResponsibilities, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/responsibilities', [{ responsibilities: [PLANTS] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [PLANTS] });
  });
});
