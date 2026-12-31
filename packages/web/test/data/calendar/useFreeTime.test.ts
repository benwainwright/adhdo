import { renderHook, waitFor } from '@testing-library/react';
import { NO_CALENDAR, preferences, type CalendarStatus } from '@starter/core';
import { afterEach, beforeEach, expect, it, setSystemTime } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useFreeTime } from '#src/data/calendar/useFreeTime.ts';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { stubApi } from '#test/support/stub-api.ts';

const NOW = '2027-01-04T12:00:00.000Z';
const LATER = {
  title: 'Next week',
  startsAt: '2027-01-12T19:00:00.000Z',
  endsAt: '2027-01-12T20:00:00.000Z',
};

beforeEach(() => {
  setSystemTime(new Date(NOW));
});

afterEach(() => {
  setSystemTime();
});

const renderFreeTime = async (calendar: CalendarStatus) => {
  stubApi({
    'GET /api/preferences': [preferences.parse({})],
    'GET /api/calendar': [calendar],
    'GET /api/check-ins/recent': [{ checkIns: [] }],
  });
  const { result } = renderHook(useFreeTime, { wrapper: PrivateCache });
  expect(result.current.isPending).toBe(true);
  await waitFor(() => {
    expect(result.current.isPending).toBe(false);
  });
  return result.current;
};

it('fits around what’s in the calendar', async () => {
  const busy = [LATER, TRAINING, DINNER];
  expect(await renderFreeTime({ kind: 'connected', checkedAt: NOW, busy })).toEqual({
    isPending: false,
    availability: { kind: 'free', minutes: 90 },
    fullDays: ['2027-01-07'],
    room: {
      knowledge: 'calendar',
      things: 4,
      openDays: [
        '2027-01-04',
        '2027-01-05',
        '2027-01-06',
        '2027-01-08',
        '2027-01-09',
        '2027-01-10',
      ],
      longDays: [],
      tiringDays: [],
      eveningsOff: 2,
    },
    isLongDay: false,
    today: [DINNER],
    thisWeek: [DINNER, TRAINING],
  });
});

it('shows nothing from a calendar it can’t trust', async () => {
  expect(await renderFreeTime({ kind: 'lapsed', checkedAt: NOW, busy: [DINNER] })).toMatchObject({
    availability: { kind: 'unknown' },
    room: { knowledge: 'stale', things: 5 },
    today: [],
    thisWeek: [],
  });
});

it('changes nothing for someone without a calendar', async () => {
  expect(await renderFreeTime(NO_CALENDAR)).toMatchObject({
    availability: { kind: 'unasked' },
    fullDays: [],
    today: [],
  });
});
