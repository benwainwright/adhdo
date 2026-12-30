import { z } from 'zod';
import { findLocalDate } from './dates.ts';
import type { Clock } from './tasks.ts';

export const busyTime = z.object({
  title: z.string(),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
});
export type BusyTime = z.infer<typeof busyTime>;

export const calendarStatus = z.object({
  kind: z.enum(['unavailable', 'disconnected', 'connected', 'lapsed']),
  checkedAt: z.iso.datetime().nullable(),
  busy: z.array(busyTime),
});
export type CalendarStatus = z.infer<typeof calendarStatus>;

export const NO_CALENDAR: CalendarStatus = { kind: 'unavailable', checkedAt: null, busy: [] };

export interface Span {
  readonly start: number;
  readonly end: number;
}

const toSpan = ({ startsAt, endsAt }: BusyTime): Span => ({
  start: Date.parse(startsAt),
  end: Date.parse(endsAt),
});

export function listBusySpans(busy: readonly BusyTime[]): readonly Span[] {
  const joined: Span[] = [];
  const spans = busy
    .map((each) => toSpan(each))
    .toSorted((first, second) => first.start - second.start);
  for (const span of spans) {
    const last = joined.at(-1);
    if (last && span.start <= last.end) {
      joined[joined.length - 1] = { start: last.start, end: Math.max(last.end, span.end) };
    } else {
      joined.push(span);
    }
  }
  return joined;
}

export function listCommitments(
  { busy, until }: { readonly busy: readonly BusyTime[]; readonly until: string },
  { now, timeZone }: Clock,
) {
  return busy
    .filter(({ endsAt }) => Date.parse(endsAt) > now.getTime())
    .filter(({ startsAt }) => findLocalDate(new Date(startsAt), timeZone) <= until)
    .toSorted((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt));
}

export function findBusyEnd(busy: readonly BusyTime[], now: Date) {
  const at = now.getTime();
  const current = listBusySpans(busy).find(({ start, end }) => start <= at && at < end);
  return current && new Date(current.end);
}
