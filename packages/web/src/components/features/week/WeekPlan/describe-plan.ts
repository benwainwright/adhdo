import type { findLastWeek } from '@starter/core';

type Pace = NonNullable<ReturnType<typeof findLastWeek>>['pace'];

const PACE_NOTES = new Map<Pace | undefined, string>([
  ['stopped', 'Last week didn’t go to plan, and that’s fine. Here’s a small start instead.'],
  ['slower', 'Kept close to what fitted into last week.'],
  ['finished', 'You moved everything you planned last week. There’s no need to add more.'],
]);

export const describePace = (pace: Pace | undefined) => PACE_NOTES.get(pace) ?? '';

export const describeWaiting = (count: number) =>
  count === 1 ? 'One other thing can wait.' : `${String(count)} other things can wait.`;
