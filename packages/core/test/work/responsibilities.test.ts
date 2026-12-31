import { expect, it } from 'bun:test';
import { findNextDate, findSkipDate, isOpportunity } from '#src/work/responsibilities.ts';

const BATHROOM = {
  intervalDays: 7,
  lastDoneOn: '2027-01-11',
  status: 'active',
  deferredUntil: null,
} as const;

it('counts the interval from the day it was actually done', () => {
  expect(findNextDate(BATHROOM)).toBe('2027-01-18');
  expect(findNextDate({ ...BATHROOM, lastDoneOn: null })).toBeNull();
});

it('leaves a skipped one alone for a whole interval from today', () => {
  const until = findSkipDate(BATHROOM, '2027-02-01');
  expect(until).toBe('2027-02-08');
  const skipped = { ...BATHROOM, deferredUntil: until };
  expect(isOpportunity(skipped, '2027-02-07')).toBe(false);
  expect(isOpportunity(skipped, '2027-02-08')).toBe(true);
});

it.each([
  { how: 'before the interval has passed', changed: {}, today: '2027-01-17', expected: false },
  { how: 'on the day', changed: {}, today: '2027-01-18', expected: true },
  { how: 'long after', changed: {}, today: '2027-06-01', expected: true },
  { how: 'never done', changed: { lastDoneOn: null }, today: '2027-01-01', expected: true },
  { how: 'paused', changed: { status: 'paused' as const }, today: '2027-06-01', expected: false },
  {
    how: 'put off',
    changed: { deferredUntil: '2027-06-02' },
    today: '2027-06-01',
    expected: false,
  },
  {
    how: 'back after being put off',
    changed: { deferredUntil: '2027-06-01' },
    today: '2027-06-01',
    expected: true,
  },
])('knows whether it is worth doing: $how', ({ changed, today, expected }) => {
  expect(isOpportunity({ ...BATHROOM, ...changed }, today)).toBe(expected);
});
