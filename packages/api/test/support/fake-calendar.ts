import { vi } from 'bun:test';
import type { CalendarProvider, EventsAnswer } from '#src/calendar/calendar-provider.ts';

export const DINNER = {
  title: 'Dinner with Sam',
  startsAt: '2027-01-05T18:30:00.000Z',
  endsAt: '2027-01-05T22:00:00.000Z',
};

export function fakeCalendar() {
  const provider = {
    buildConsentUrl: vi.fn<CalendarProvider['buildConsentUrl']>(
      ({ state }) => `https://calendar.example/consent?state=${state}`,
    ),
    fetchToken: vi.fn<CalendarProvider['fetchToken']>(() => Promise.resolve('refresh-token')),
    fetchEvents: vi.fn<CalendarProvider['fetchEvents']>((): Promise<EventsAnswer> =>
      Promise.resolve({ kind: 'events', busy: [DINNER] }),
    ),
    removeAccess: vi.fn<CalendarProvider['removeAccess']>(() => Promise.resolve()),
  };
  return { provider, source: { provider, secret: 'calendar-secret' } };
}
