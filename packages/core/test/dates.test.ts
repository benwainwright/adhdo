import { expect, it } from 'bun:test';
import {
  addDays,
  countDaysBetween,
  findInstant,
  findLocalDate,
  findLocalTime,
} from '#src/index.ts';

const LONDON = 'Europe/London';

it.each([
  { instant: '2027-01-04T23:30:00Z', date: '2027-01-04', time: '23:30' },
  { instant: '2027-07-04T23:30:00Z', date: '2027-07-05', time: '00:30' },
])('reads $instant on a London calendar and clock', ({ instant, date, time }) => {
  expect(findLocalDate(new Date(instant), LONDON)).toBe(date);
  expect(findLocalTime(new Date(instant), LONDON)).toBe(time);
});

it('counts days without losing one when the clocks change', () => {
  expect(addDays('2027-03-27', 2)).toBe('2027-03-29');
  expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  expect(countDaysBetween('2027-03-27', '2027-03-29')).toBe(2);
  expect(countDaysBetween('2027-01-05', '2027-01-04')).toBe(-1);
});

it.each([
  { date: '2027-01-04', time: '09:00', instant: '2027-01-04T09:00:00.000Z' },
  { date: '2027-07-04', time: '09:00', instant: '2027-07-04T08:00:00.000Z' },
  { date: '2027-03-28', time: '00:30', instant: '2027-03-28T00:30:00.000Z' },
  { date: '2027-03-28', time: '03:00', instant: '2027-03-28T02:00:00.000Z' },
  { date: '2027-10-31', time: '00:30', instant: '2027-10-30T23:30:00.000Z' },
  { date: '2027-10-31', time: '03:00', instant: '2027-10-31T03:00:00.000Z' },
])('finds when $date $time happens in London', ({ instant, ...moment }) => {
  expect(findInstant(moment, LONDON).toISOString()).toBe(instant);
});
