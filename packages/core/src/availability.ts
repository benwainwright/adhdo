import { listBusySpans, type CalendarStatus, type Span } from './calendar.ts';
import { findInstant, findLocalDate, isWeekday } from './dates.ts';
import type { Preferences } from './preferences.ts';
import type { Clock } from './tasks.ts';

export type Availability =
  | { readonly kind: 'rest' | 'busy' | 'unknown' | 'unasked' }
  | { readonly kind: 'free'; readonly minutes: number };

interface Circumstances {
  readonly preferences: Preferences;
  readonly calendar: CalendarStatus;
  readonly clock: Clock;
}

const MINUTE_MS = 60_000;
const LEAST_MINUTES = 30;
const LONGEST_TRUST_MS = 21_600_000;

const isRestDay = ({ restDays }: Preferences, today: string) =>
  restDays.some((day) => isWeekday(today, day));

const isWeekend = (today: string) => isWeekday(today, 'saturday') || isWeekday(today, 'sunday');

const isTrusted = ({ kind, checkedAt }: CalendarStatus, now: Date) =>
  kind === 'connected' &&
  checkedAt !== null &&
  now.getTime() - Date.parse(checkedAt) <= LONGEST_TRUST_MS;

function findFreeWindow({ preferences, clock }: Circumstances): Span {
  const { now, timeZone } = clock;
  const date = findLocalDate(now, timeZone);
  const from = isWeekend(date) ? preferences.weekendFrom : preferences.eveningFrom;
  const start = findInstant({ date, time: from }, timeZone).getTime();
  const end = findInstant({ date, time: preferences.freeUntil }, timeZone).getTime();
  return { start: Math.max(start, now.getTime()), end };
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
  if (isRestDay(preferences, findLocalDate(clock.now, clock.timeZone))) {
    return { kind: 'rest' };
  }
  const window = findFreeWindow(circumstances);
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
