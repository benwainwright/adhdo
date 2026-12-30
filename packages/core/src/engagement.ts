import { z } from 'zod';
import { countDaysBetween, findLocalDate } from './dates.ts';
import type { Clock } from './tasks.ts';

export const DAYS_AWAY = 7;

export const engagement = z.object({ lastActiveAt: z.iso.datetime().nullable() });
export type Engagement = z.infer<typeof engagement>;

export function isReturning({ lastActiveAt }: Engagement, { now, timeZone }: Clock) {
  if (lastActiveAt === null) {
    return false;
  }
  const lastDay = findLocalDate(new Date(lastActiveAt), timeZone);
  return countDaysBetween(lastDay, findLocalDate(now, timeZone)) >= DAYS_AWAY;
}
