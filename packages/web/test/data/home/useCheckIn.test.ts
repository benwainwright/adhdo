import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useCheckIn } from '#src/data/home/useCheckIn.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('shows the latest answer after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(() => useCheckIn(), { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/check-ins/latest', [{ checkIn: null }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: null });
  });
});
