import { findLocalDate, findLocalTime, type CalendarStatus, type Clock } from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

function describeChecked(checkedAt: string, { now, timeZone }: Clock) {
  const at = new Date(checkedAt);
  const date = findLocalDate(at, timeZone);
  const day = date === findLocalDate(now, timeZone) ? '' : ` on ${formatDay(date)}`;
  return `Google Calendar is connected, and was last checked at ${findLocalTime(at, timeZone)}${day}.`;
}

export function describeConnection({ kind, checkedAt }: CalendarStatus, clock: Clock) {
  switch (kind) {
    case 'unavailable': {
      return 'Calendars haven’t been set up on the server yet.';
    }
    case 'disconnected': {
      return 'Connect your calendar and suggestions will fit around it. ADHDo keeps only the titles and times of events in your main calendar, and can’t change anything.';
    }
    case 'lapsed': {
      return 'Google has stopped sharing your calendar with ADHDo, so suggestions can’t fit around it.';
    }
    case 'connected': {
      return checkedAt === null
        ? 'Google Calendar is connected, but it couldn’t be checked just now. ADHDo will keep trying.'
        : describeChecked(checkedAt, clock);
    }
  }
}
