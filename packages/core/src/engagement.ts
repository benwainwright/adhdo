import { z } from 'zod';
import { countDaysBetween, findLocalDate } from './dates.ts';
import type { Clock } from './tasks.ts';

export const DAYS_AWAY = 7;

export const engagement = z.object({ lastActiveAt: z.iso.datetime().nullable() });
export type Engagement = z.infer<typeof engagement>;

interface Absence extends Engagement {
  readonly daysAway?: number | undefined;
}

export function isReturning(
  { lastActiveAt, daysAway = DAYS_AWAY }: Absence,
  { now, timeZone }: Clock,
) {
  if (lastActiveAt === null) {
    return false;
  }
  const lastDay = findLocalDate(new Date(lastActiveAt), timeZone);
  return countDaysBetween(lastDay, findLocalDate(now, timeZone)) >= daysAway;
}
