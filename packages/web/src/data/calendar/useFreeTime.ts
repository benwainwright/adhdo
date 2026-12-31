import {
  addDays,
  describeAvailability,
  findLocalDate,
  findPlanWeek,
  findWeekRoom,
  isLongDay,
  listCommitments,
  listFullDays,
} from '@starter/core';
import { useTiringWeekdays } from '#src/data/home/useTiringWeekdays.ts';
import { usePreferences } from '#src/data/settings/usePreferences.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { useCalendar } from './useCalendar.ts';

const DAYS_TO_SUNDAY = 6;

export function useFreeTime() {
  const { choices, isPending } = usePreferences();
  const calendar = useCalendar();
  const tiring = useTiringWeekdays();
  const clock = useClock();
  const circumstances = { preferences: choices, calendar: calendar.status, clock };
  const today = findLocalDate(clock.now, clock.timeZone);
  const sunday = addDays(findPlanWeek(today), DAYS_TO_SUNDAY);
  const room = findWeekRoom(circumstances, tiring.weekdays);
  const busy = room.knowledge === 'calendar' ? calendar.status.busy : [];
  return {
    isPending: isPending || calendar.isPending || tiring.isPending,
    availability: describeAvailability(circumstances),
    fullDays: listFullDays(circumstances),
    room,
    isLongDay: isLongDay(circumstances, today),
    today: listCommitments({ busy, until: today }, clock),
    thisWeek: listCommitments({ busy, until: sunday }, clock),
  };
}
