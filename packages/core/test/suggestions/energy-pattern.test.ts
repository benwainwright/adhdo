import { expect, it } from 'bun:test';
import { listTiringWeekdays, type Energy, type NewCheckIn } from '#src/index.ts';

const answer = (on: string, energy: Energy): NewCheckIn => ({
  id: on,
  kind: 'energy',
  energy,
  minutes: null,
  on,
});

const WEDNESDAYS = ['2027-01-20', '2027-01-13', '2027-01-06'] as const;

it('notices a day that is usually tiring', () => {
  const answers = [
    ...WEDNESDAYS.map((on, index) => answer(on, index === 0 ? 'rest' : 'low')),
    answer('2027-01-05', 'low'),
  ];
  expect(listTiringWeekdays(answers)).toEqual(['wednesday']);
});

it('waits for a few answers, and for most of them to agree', () => {
  expect(listTiringWeekdays(WEDNESDAYS.slice(1).map((on) => answer(on, 'low')))).toEqual([]);
  const mixed = WEDNESDAYS.map((on, index) => answer(on, index === 0 ? 'low' : 'high'));
  expect(listTiringWeekdays(mixed)).toEqual([]);
});

it('goes by the last answer of each day', () => {
  const answers = WEDNESDAYS.flatMap((on) => [answer(on, 'medium'), answer(on, 'low')]);
  expect(listTiringWeekdays(answers)).toEqual([]);
});
