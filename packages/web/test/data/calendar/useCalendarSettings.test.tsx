import { act, renderHook, waitFor } from '@testing-library/react';
import { NO_CALENDAR, type CalendarStatus } from '@starter/core';
import { expect, it } from 'bun:test';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useCalendarSettings } from '#src/data/calendar/useCalendarSettings.ts';
import { DINNER } from '#stories/sample-calendar.ts';
import { stubApi } from '#test/support/stub-api.ts';

const CONNECTED: CalendarStatus = {
  kind: 'connected',
  checkedAt: '2027-01-04T11:50:00.000Z',
  busy: [DINNER],
};
const DISCONNECTED: CalendarStatus = { ...NO_CALENDAR, kind: 'disconnected' };

const renderSettings = async (address: string) => {
  const api = stubApi({ 'GET /api/calendar': [CONNECTED] });
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <MemoryRouter initialEntries={[address]}>
      <PrivateCache>{children}</PrivateCache>
    </MemoryRouter>
  );
  const { result } = renderHook(useCalendarSettings, { wrapper });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: CONNECTED });
  });
  return { api, result };
};

it('says when connecting didn’t work, until something else happens', async () => {
  const { api, result } = await renderSettings('/settings?calendar=failed');
  expect(result.current.notice.text).toBe('Your calendar didn’t connect. You can try again.');
  api.answer('DELETE /api/calendar', [{}]);
  api.answer('GET /api/calendar', [DISCONNECTED]);
  act(() => {
    result.current.disconnect();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toMatch(/^Disconnected\./);
  });
  expect(result.current.state).toEqual({ kind: 'ready', data: DISCONNECTED });
});

it('puts the calendar back when it couldn’t be disconnected', async () => {
  const { result } = await renderSettings('/settings');
  expect(result.current.notice.text).toBe('');
  act(() => {
    result.current.disconnect();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toMatch(/^Couldn’t disconnect/);
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: CONNECTED });
  });
});
