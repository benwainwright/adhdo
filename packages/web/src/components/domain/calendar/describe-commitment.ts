import { addDays, findLocalDate, findLocalTime, type BusyTime, type Clock } from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

const DAY_MS = 86_400_000;
const MIDNIGHT = '00:00';

function describeTime({ startsAt, endsAt }: BusyTime, { now, timeZone }: Clock) {
  const [start, end] = [new Date(startsAt), new Date(endsAt)];
  const today = findLocalDate(now, timeZone);
  const startDate = findLocalDate(start, timeZone);
  const [from, to] = [findLocalTime(start, timeZone), findLocalTime(end, timeZone)];
  const isAllDay = from === MIDNIGHT && to === MIDNIGHT;
  const endDate = findLocalDate(end, timeZone);
  const lastDate = isAllDay ? addDays(endDate, -1) : endDate;
  const isLong = end.getTime() - start.getTime() >= DAY_MS;
  if (isLong && lastDate > startDate && lastDate > today) {
    return `Until ${formatDay(lastDate)}`;
  }
  if (isAllDay) {
    return 'All day';
  }
  return startDate < today ? `Until ${to}` : `${from} to ${to}`;
}

export function describeCommitment(commitment: BusyTime, clock: Clock) {
  const { startsAt, title } = commitment;
  const startDate = findLocalDate(new Date(startsAt), clock.timeZone);
  const today = findLocalDate(clock.now, clock.timeZone);
  return {
    day: startDate <= today ? 'Today' : formatDay(startDate),
    time: describeTime(commitment, clock),
    title: title === '' ? 'Busy' : title,
  };
}
