import { listBusySpans, type CalendarStatus, type Span } from './calendar.ts';
import { addDays, findInstant, findLocalDate, isWeekday } from './dates.ts';
import { findPlanWeek } from './plans.ts';
import type { Preferences } from './preferences.ts';
import type { Clock } from './tasks.ts';

export type Availability =
  | { readonly kind: 'rest' | 'busy' | 'unknown' | 'unasked' }
  | { readonly kind: 'free'; readonly minutes: number };

export interface Circumstances {
  readonly preferences: Preferences;
  readonly calendar: CalendarStatus;
  readonly clock: Clock;
}

export const CALENDAR_DAYS = 28;
const DAYS_IN_WEEK = 7;
const MINUTE_MS = 60_000;
const LEAST_MINUTES = 30;
const LONGEST_TRUST_MS = 21_600_000;

const isRestDay = ({ restDays }: Preferences, date: string) =>
  restDays.some((day) => isWeekday(date, day));

const isWeekend = (date: string) => isWeekday(date, 'saturday') || isWeekday(date, 'sunday');

const isTrusted = ({ kind, checkedAt }: CalendarStatus, now: Date) =>
  kind === 'connected' &&
  checkedAt !== null &&
  now.getTime() - Date.parse(checkedAt) <= LONGEST_TRUST_MS;

function findFreeWindow({ preferences, clock }: Circumstances, date: string): Span {
  const from = isWeekend(date) ? preferences.weekendFrom : preferences.eveningFrom;
  return {
    start: findInstant({ date, time: from }, clock.timeZone).getTime(),
    end: findInstant({ date, time: preferences.freeUntil }, clock.timeZone).getTime(),
  };
}

function findRemainingWindow(circumstances: Circumstances, today: string): Span {
  const { start, end } = findFreeWindow(circumstances, today);
  return { start: Math.max(start, circumstances.clock.now.getTime()), end };
}

function countFreeMinutes(window: Span, busy: readonly Span[]) {
  let free = window.end - window.start;
  for (const { start, end } of busy) {
    free -= Math.max(0, Math.min(end, window.end) - Math.max(start, window.start));
  }
  return Math.floor(free / MINUTE_MS);
}

export function describeAvailability(circumstances: Circumstances): Availability {
  const { preferences, calendar, clock } = circumstances;
  const today = findLocalDate(clock.now, clock.timeZone);
  if (isRestDay(preferences, today)) {
    return { kind: 'rest' };
  }
  const window = findRemainingWindow(circumstances, today);
  const isAsked = calendar.kind === 'connected' || calendar.kind === 'lapsed';
  if (!isAsked || window.start >= window.end) {
    return { kind: 'unasked' };
  }
  if (!isTrusted(calendar, clock.now)) {
    return { kind: 'unknown' };
  }
  const minutes = countFreeMinutes(window, listBusySpans(calendar.busy));
  return minutes < LEAST_MINUTES ? { kind: 'busy' } : { kind: 'free', minutes };
}

export function listFullDays(circumstances: Circumstances): readonly string[] {
  const { preferences, calendar, clock } = circumstances;
  const today = findLocalDate(clock.now, clock.timeZone);
  const busy = listBusySpans(calendar.busy);
  const isFull = (date: string) => {
    const window = findFreeWindow(circumstances, date);
    const isUsual = window.end - window.start >= LEAST_MINUTES * MINUTE_MS;
    return isUsual && countFreeMinutes(window, busy) < LEAST_MINUTES;
  };
  return Array.from({ length: CALENDAR_DAYS }, (_day, index) => addDays(today, index)).filter(
    (date) => isRestDay(preferences, date) || (busy.length > 0 && isFull(date)),
  );
}

export function countFreeDays(circumstances: Circumstances): number | undefined {
  const { preferences, calendar, clock } = circumstances;
  if (!isTrusted(calendar, clock.now)) {
    return undefined;
  }
  const today = findLocalDate(clock.now, clock.timeZone);
  const nextWeek = addDays(findPlanWeek(today), DAYS_IN_WEEK);
  const busy = listBusySpans(calendar.busy);
  return Array.from({ length: DAYS_IN_WEEK }, (_day, index) => addDays(today, index)).filter(
    (date) =>
      date < nextWeek &&
      !isRestDay(preferences, date) &&
      countFreeMinutes(findRemainingWindow(circumstances, date), busy) >= LEAST_MINUTES,
  ).length;
}
