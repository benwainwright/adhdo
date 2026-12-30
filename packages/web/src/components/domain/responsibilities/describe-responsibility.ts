import { findNextDate, isOpportunity, type Responsibility } from '@starter/core';
import { describeEffort } from '#src/components/domain/tasks/describe-task.ts';
import { formatDay } from '#src/lib/format.ts';

const WEEK = 7;

export function describeInterval(days: number) {
  const isWeeks = days % WEEK === 0;
  const count = isWeeks ? days / WEEK : days;
  const unit = isWeeks ? 'week' : 'day';
  return count === 1 ? `Every ${unit}` : `Every ${String(count)} ${unit}s`;
}

export const describeRhythm = (responsibility: Responsibility) =>
  [describeInterval(responsibility.intervalDays), describeEffort(responsibility)]
    .filter(Boolean)
    .join(' · ');

export function describeLastTime(responsibility: Responsibility, today: string) {
  const { lastDoneOn, deferredUntil, status } = responsibility;
  const last = lastDoneOn === null ? '' : `Last done ${formatDay(lastDoneOn)}.`;
  const next = [findNextDate(responsibility), deferredUntil]
    .filter((date) => date !== null)
    .toSorted((first, second) => first.localeCompare(second))
    .at(-1);
  if (next === undefined || status !== 'active' || isOpportunity(responsibility, today)) {
    return last;
  }
  return [last, `Next around ${formatDay(next)}.`].filter(Boolean).join(' ');
}
