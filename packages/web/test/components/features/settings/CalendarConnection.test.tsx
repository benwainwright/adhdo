import type { CalendarStatus } from '@starter/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { CalendarConnection } from '#src/components/features/settings/CalendarConnection/CalendarConnection.tsx';
import { CLOCK } from '#stories/sample-data.ts';

const renderCalendar = (status: Partial<CalendarStatus>) => {
  const disconnect = vi.fn();
  const data = { kind: 'connected' as const, checkedAt: null, busy: [], ...status };
  render(
    <CalendarConnection
      state={{ kind: 'ready', data }}
      clock={CLOCK}
      notice={{ text: '' }}
      disconnect={disconnect}
      retry={vi.fn()}
    />,
  );
  return disconnect;
};

it('says what will be read before connecting', () => {
  renderCalendar({ kind: 'disconnected' });
  expect(screen.getByText(/only the titles and times of events/)).toBeVisible();
  const link = screen.getByRole('link', { name: 'Connect Google Calendar' });
  expect(link).toHaveAttribute('href', '/api/calendar/connect');
  expect(screen.queryByRole('button')).toBeNull();
});

it.each([
  { checkedAt: '2027-01-04T11:50:00.000Z', text: /last checked at 11:50\.$/ },
  { checkedAt: '2027-01-03T09:00:00.000Z', text: /last checked at 09:00 on Sun 3 Jan\.$/ },
  { checkedAt: null, text: /couldn’t be checked just now/ },
])('says when it was last checked, for $checkedAt', async ({ checkedAt, text }) => {
  const disconnect = renderCalendar({ checkedAt });
  expect(screen.getByText(text)).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Disconnect your calendar' }));
  expect(disconnect).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Disconnect' }));
  expect(disconnect).toHaveBeenCalled();
});

it('offers to connect again when access has ended', () => {
  renderCalendar({ kind: 'lapsed' });
  expect(screen.getByRole('link', { name: 'Connect Google Calendar again' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Disconnect your calendar' })).toBeVisible();
});

it('offers nothing when calendars aren’t set up', () => {
  renderCalendar({ kind: 'unavailable' });
  expect(screen.getByText(/haven’t been set up/)).toBeVisible();
  expect(screen.queryByRole('link')).toBeNull();
});
