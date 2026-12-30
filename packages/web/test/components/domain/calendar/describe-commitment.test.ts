import { expect, it } from 'bun:test';
import { describeCommitment } from '#src/components/domain/calendar/describe-commitment.ts';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';

const MIDNIGHT = 'T00:00:00.000Z';

it.each([
  { event: DINNER, day: 'Today', time: '19:00 to 21:00', title: 'Dinner with Sam' },
  { event: TRAINING, day: 'Thu 7 Jan', time: 'All day', title: 'Training day' },
  {
    event: { ...DINNER, startsAt: '2027-01-03T23:00:00.000Z', title: '' },
    day: 'Today',
    time: 'Until 21:00',
    title: 'Busy',
  },
  {
    event: { title: 'Trip', startsAt: `2027-01-02${MIDNIGHT}`, endsAt: `2027-01-07${MIDNIGHT}` },
    day: 'Today',
    time: 'Until Wed 6 Jan',
    title: 'Trip',
  },
  {
    event: { title: 'Trip', startsAt: `2027-01-02${MIDNIGHT}`, endsAt: `2027-01-05${MIDNIGHT}` },
    day: 'Today',
    time: 'All day',
    title: 'Trip',
  },
  {
    event: { ...DINNER, startsAt: '2027-01-08T18:00:00.000Z', endsAt: '2027-01-10T16:00:00.000Z' },
    day: 'Fri 8 Jan',
    time: 'Until Sun 10 Jan',
    title: 'Dinner with Sam',
  },
])('writes “$title” as $day, $time', ({ event, day, time, title }) => {
  expect(describeCommitment(event, CLOCK)).toEqual({ day, time, title });
});
