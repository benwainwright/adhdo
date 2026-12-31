import { addDays, findLocalDate, isWeekday, type Weekday } from '#src/dates.ts';
import { findPlanWeek } from '#src/planning/plans.ts';
import {
  isLongDay,
  isRestDay,
  listDaysLeft,
  listOpenDays,
  type Circumstances,
} from './availability.ts';

const DAYS_IN_WEEK = 7;
const HALF = 0.5;

export interface WeekRoom {
  readonly knowledge: 'calendar' | 'stale' | 'none';
  readonly things: number;
  readonly openDays: readonly string[];
  readonly longDays: readonly string[];
  readonly tiringDays: readonly string[];
  readonly eveningsOff: number;
}

function listWholeWeek({ clock }: Circumstances) {
  const week = findPlanWeek(findLocalDate(clock.now, clock.timeZone));
  return Array.from({ length: DAYS_IN_WEEK }, (_day, index) => addDays(week, index));
}

function countEveningsOff({ preferences }: Circumstances, days: readonly string[]) {
  const share = Math.round((preferences.eveningsOff * days.length) / DAYS_IN_WEEK);
  const resting = days.filter((date) => isRestDay(preferences, date)).length;
  return Math.max(0, share - resting);
}

function describeKnowledge({ calendar }: Circumstances, isKnown: boolean) {
  if (isKnown) {
    return 'calendar';
  }
  return calendar.kind === 'connected' || calendar.kind === 'lapsed' ? 'stale' : 'none';
}

export function findWeekRoom(
  circumstances: Circumstances,
  tiringWeekdays: readonly Weekday[],
): WeekRoom {
  const known = listOpenDays(circumstances);
  const days = known ? listDaysLeft(circumstances.clock) : listWholeWeek(circumstances);
  const openDays = known ?? days.filter((date) => !isRestDay(circumstances.preferences, date));
  const longDays = openDays.filter((date) => isLongDay(circumstances, date));
  const tiringDays = openDays.filter(
    (date) => !longDays.includes(date) && tiringWeekdays.some((day) => isWeekday(date, day)),
  );
  const eveningsOff = countEveningsOff(circumstances, days);
  const room = openDays.length - (longDays.length + tiringDays.length) * HALF - eveningsOff;
  return {
    knowledge: describeKnowledge(circumstances, known !== undefined),
    things: Math.max(0, Math.ceil(room)),
    openDays,
    longDays,
    tiringDays,
    eveningsOff,
  };
}
