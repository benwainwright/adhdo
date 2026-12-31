import { act, renderHook, waitFor } from '@testing-library/react';
import { NO_CALENDAR } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useCalendar } from '#src/data/calendar/useCalendar.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('never mistakes a failure for an empty calendar, and recovers', async () => {
  const api = stubApi({ 'GET /api/calendar': [{ error: 'Broken' }, 500] });
  const { result } = renderHook(useCalendar, { wrapper: PrivateCache });
  expect(result.current.isPending).toBe(true);
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  expect(result.current.status).toEqual({ kind: 'connected', checkedAt: null, busy: [] });
  api.answer('GET /api/calendar', [NO_CALENDAR]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: NO_CALENDAR });
  });
  expect(result.current.status).toEqual(NO_CALENDAR);
});
