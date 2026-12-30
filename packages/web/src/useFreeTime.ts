import {
  addDays,
  countFreeDays,
  describeAvailability,
  findLocalDate,
  findPlanWeek,
  listCommitments,
  listFullDays,
} from '@starter/core';
import { useCalendar } from './useCalendar.ts';
import { useClock } from './useClock.ts';
import { usePreferences } from './usePreferences.ts';

const DAYS_TO_SUNDAY = 6;

export function useFreeTime() {
  const { choices, isPending } = usePreferences();
  const calendar = useCalendar();
  const clock = useClock();
  const circumstances = { preferences: choices, calendar: calendar.status, clock };
  const today = findLocalDate(clock.now, clock.timeZone);
  const sunday = addDays(findPlanWeek(today), DAYS_TO_SUNDAY);
  const freeDays = countFreeDays(circumstances);
  const busy = freeDays === undefined ? [] : calendar.status.busy;
  return {
    isPending: isPending || calendar.isPending,
    availability: describeAvailability(circumstances),
    fullDays: listFullDays(circumstances),
    freeDays,
    today: listCommitments({ busy, until: today }, clock),
    thisWeek: listCommitments({ busy, until: sunday }, clock),
  };
}
