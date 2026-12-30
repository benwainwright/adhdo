import { addDays, findInstant, findLocalDate, findLocalTime } from './dates.ts';
import type { Preferences } from './preferences.ts';
import type { Clock } from './tasks.ts';

type QuietHours = Pick<Preferences, 'quietFrom' | 'quietUntil'>;

function isQuietAt(time: string, { quietFrom, quietUntil }: QuietHours) {
  const hasStarted = time >= quietFrom;
  const hasYetToEnd = time < quietUntil;
  return quietFrom > quietUntil ? hasStarted || hasYetToEnd : hasStarted && hasYetToEnd;
}

export function findQuietEnd(hours: QuietHours, { now, timeZone }: Clock) {
  const time = findLocalTime(now, timeZone);
  if (!isQuietAt(time, hours)) {
    return;
  }
  const today = findLocalDate(now, timeZone);
  const date = time < hours.quietUntil ? today : addDays(today, 1);
  return findInstant({ date, time: hours.quietUntil }, timeZone);
}
