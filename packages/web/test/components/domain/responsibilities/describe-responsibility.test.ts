import { expect, it } from 'bun:test';
import {
  describeInterval,
  describeLastTime,
  describeRhythm,
} from '#src/components/domain/responsibilities/describe-responsibility.ts';
import { CLEANING, PLANTS } from '#stories/sample-data.ts';

const TODAY = '2027-01-04';

it.each([
  { days: 1, text: 'Every day' },
  { days: 10, text: 'Every 10 days' },
  { days: 7, text: 'Every week' },
  { days: 14, text: 'Every 2 weeks' },
])('describes a gap of $days as "$text"', ({ days, text }) => {
  expect(describeInterval(days)).toBe(text);
});

it('describes the gap and the effort together', () => {
  expect(describeRhythm(CLEANING)).toMatch(/^Every week · .*20/);
  expect(describeRhythm({ ...CLEANING, estimateMinutes: null, effort: 'unknown' })).toBe(
    'Every week',
  );
});

it.each([
  { name: 'worth doing', responsibility: CLEANING, text: 'Last done Sun 20 Dec.' },
  {
    name: 'done recently',
    responsibility: PLANTS,
    text: 'Last done Sun 3 Jan. Next around Sun 10 Jan.',
  },
  {
    name: 'put off for longer than its gap',
    responsibility: { ...PLANTS, deferredUntil: '2027-01-12' },
    text: 'Last done Sun 3 Jan. Next around Tue 12 Jan.',
  },
  {
    name: 'never done and put off',
    responsibility: { ...PLANTS, lastDoneOn: null, deferredUntil: '2027-01-12' },
    text: 'Next around Tue 12 Jan.',
  },
  { name: 'never done', responsibility: { ...PLANTS, lastDoneOn: null }, text: '' },
  {
    name: 'paused',
    responsibility: { ...PLANTS, status: 'paused' as const },
    text: 'Last done Sun 3 Jan.',
  },
])('never calls one that is $name late', ({ responsibility, text }) => {
  expect(describeLastTime(responsibility, TODAY)).toBe(text);
});
