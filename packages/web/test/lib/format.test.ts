import { expect, it } from 'bun:test';
import {
  formatAddedPoints,
  formatDay,
  formatList,
  formatLongDay,
  formatMinutes,
  formatPoints,
  formatWeekday,
} from '#src/lib/format.ts';

it('writes a list', () => {
  expect(formatList(['Bins', 'Shed', 'Letter'])).toBe('Bins, Shed and Letter');
});

it('writes points, with a sign when they’re added or taken away', () => {
  expect(formatPoints(5.25)).toBe('5.25');
  expect(formatAddedPoints(5)).toBe('+5');
  expect(formatAddedPoints(-1)).toBe('-1');
});

it('writes a day', () => {
  expect(formatDay('2027-01-04')).toBe('Mon 4 Jan');
  expect(formatLongDay('2027-01-04')).toBe('Monday 4 January');
  expect(formatWeekday('2027-01-04')).toBe('Monday');
});

it.each([
  { minutes: 10, text: '10 min' },
  { minutes: 60, text: '1 h' },
  { minutes: 90, text: '1 h 30 min' },
])('writes $minutes minutes as $text', ({ minutes, text }) => {
  expect(formatMinutes(minutes)).toBe(text);
});
