import type { WeekRoom } from '@starter/core';
import { formatList, formatWeekday } from '#src/lib/format.ts';

const nameDays = (days: readonly string[]) => formatList(days.map((day) => formatWeekday(day)));

function describeOpenDays({ knowledge, openDays }: WeekRoom) {
  if (knowledge === 'stale') {
    return 'I couldn’t check your calendar, so I don’t know how busy this week is.';
  }
  if (knowledge === 'none') {
    return '';
  }
  if (openDays.length === 0) {
    return 'The rest of this week looks full. A tiny plan, or none, is fine.';
  }
  return openDays.length === 1
    ? 'One day up to Sunday still has some free time.'
    : `${String(openDays.length)} days up to Sunday still have some free time.`;
}

function describeLongDays({ longDays }: WeekRoom) {
  if (longDays.length === 0) {
    return '';
  }
  return longDays.length === 1
    ? `${nameDays(longDays)} looks long, so it only counts for half.`
    : `${nameDays(longDays)} look long, so they only count for half.`;
}

function describeTiringDays({ tiringDays }: WeekRoom) {
  if (tiringDays.length === 0) {
    return '';
  }
  const share = tiringDays.length === 1 ? 'that only counts' : 'those only count';
  return `You’re often low on energy on ${nameDays(tiringDays)}, so ${share} for half.`;
}

function describeEveningsOff({ knowledge, openDays, eveningsOff }: WeekRoom) {
  if (eveningsOff === 0 || knowledge === 'none' || openDays.length === 0) {
    return '';
  }
  return eveningsOff === 1
    ? 'One evening is kept free for you.'
    : `${String(eveningsOff)} evenings are kept free for you.`;
}

export const listRoomNotes = (room: WeekRoom) =>
  [
    describeOpenDays(room),
    describeLongDays(room),
    describeTiringDays(room),
    describeEveningsOff(room),
  ].filter((note) => note !== '');
