import { expect, it } from 'bun:test';
import {
  describePace,
  describeWaiting,
} from '#src/components/features/week/WeekPlan/describe-plan.ts';

it('says nothing about an ordinary week', () => {
  expect(describePace('steady')).toBe('');
});

it.each([
  { count: 1, text: 'One other thing can wait.' },
  { count: 4, text: '4 other things can wait.' },
])('says that $count can wait', ({ count, text }) => {
  expect(describeWaiting(count)).toBe(text);
});
