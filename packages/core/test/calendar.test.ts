import { expect, it } from 'bun:test';
import { listCommitments } from '#src/index.ts';

it('lists what is left up to the end of a local day, in order', () => {
  const busy = [
    ['Late film', '06T22:30', '07T00:30'],
    ['Tomorrow', '06T23:30', '07T01:00'],
    ['Dinner', '06T18:00', '06T20:00'],
    ['Dentist', '06T09:00', '06T10:00'],
    ['Call', '06T16:30', '06T17:30'],
  ].map(([title = '', start = '', end = '']) => ({
    title,
    startsAt: `2027-07-${start}:00Z`,
    endsAt: `2027-07-${end}:00Z`,
  }));
  const clock = { now: new Date('2027-07-06T17:00:00Z'), timeZone: 'Europe/London' };
  const listTitles = (until: string) =>
    listCommitments({ busy, until }, clock).map(({ title }) => title);
  expect(listTitles('2027-07-06')).toEqual(['Call', 'Dinner', 'Late film']);
  expect(listTitles('2027-07-07')).toEqual(['Call', 'Dinner', 'Late film', 'Tomorrow']);
});
