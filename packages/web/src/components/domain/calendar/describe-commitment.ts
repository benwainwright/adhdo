import { addDays, findLocalDate, findLocalTime, type BusyTime, type Clock } from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

const DAY_MS = 86_400_000;
const MIDNIGHT = '00:00';

function describeWhen({ startsAt, endsAt }: BusyTime, { now, timeZone }: Clock) {
  const [start, end] = [new Date(startsAt), new Date(endsAt)];
  const today = findLocalDate(now, timeZone);
  const startDate = findLocalDate(start, timeZone);
  const [from, to] = [findLocalTime(start, timeZone), findLocalTime(end, timeZone)];
  const isAllDay = from === MIDNIGHT && to === MIDNIGHT;
  const endDate = findLocalDate(end, timeZone);
  const lastDate = isAllDay ? addDays(endDate, -1) : endDate;
  const day = startDate <= today ? 'Today' : formatDay(startDate);
  const isLong = end.getTime() - start.getTime() >= DAY_MS;
  if (isLong && lastDate > startDate && lastDate > today) {
    return `${day} until ${formatDay(lastDate)}`;
  }
  if (isAllDay) {
    return `${day}, all day`;
  }
  return startDate < today ? `${day}, until ${to}` : `${day}, ${from} to ${to}`;
}

export const describeCommitment = (commitment: BusyTime, clock: Clock) =>
  `${describeWhen(commitment, clock)}: ${commitment.title === '' ? 'Busy' : commitment.title}`;
