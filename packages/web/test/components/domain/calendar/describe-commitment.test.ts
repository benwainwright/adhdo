import { expect, it } from 'bun:test';
import { describeCommitment } from '#src/components/domain/calendar/describe-commitment.ts';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';

const MIDNIGHT = 'T00:00:00.000Z';

it.each([
  { event: DINNER, text: 'Today, 19:00 to 21:00: Dinner with Sam' },
  { event: TRAINING, text: 'Thu 7 Jan, all day: Training day' },
  {
    event: { ...DINNER, startsAt: '2027-01-03T23:00:00.000Z', title: '' },
    text: 'Today, until 21:00: Busy',
  },
  {
    event: { title: 'Trip', startsAt: `2027-01-02${MIDNIGHT}`, endsAt: `2027-01-07${MIDNIGHT}` },
    text: 'Today until Wed 6 Jan: Trip',
  },
  {
    event: { title: 'Trip', startsAt: `2027-01-02${MIDNIGHT}`, endsAt: `2027-01-05${MIDNIGHT}` },
    text: 'Today, all day: Trip',
  },
  {
    event: { ...DINNER, startsAt: '2027-01-08T18:00:00.000Z', endsAt: '2027-01-10T16:00:00.000Z' },
    text: 'Fri 8 Jan until Sun 10 Jan: Dinner with Sam',
  },
])('writes “$text”', ({ event, text }) => {
  expect(describeCommitment(event, CLOCK)).toBe(text);
});
