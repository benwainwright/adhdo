const MINUTES_IN_HOUR = 60;

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const longDayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' });

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

const pointsFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });

const addedPointsFormat = new Intl.NumberFormat('en-GB', {
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

export const formatPoints = (points: number) => pointsFormat.format(points);

export const formatAddedPoints = (points: number) => addedPointsFormat.format(points);

export const formatList = (words: readonly string[]) => listFormat.format(words);

export const formatWeekday = (date: string) => weekdayFormat.format(new Date(date));

export const formatDay = (date: string) => dayFormat.format(new Date(date)).replace(',', '');

export const formatLongDay = (date: string) =>
  longDayFormat.format(new Date(date)).replace(',', '');

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / MINUTES_IN_HOUR);
  const rest = minutes % MINUTES_IN_HOUR;
  return [hours > 0 && `${String(hours)} h`, rest > 0 && `${String(rest)} min`]
    .filter(Boolean)
    .join(' ');
}
