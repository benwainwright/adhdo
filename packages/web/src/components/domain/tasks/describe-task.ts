import { findLocalDate, hasMissedDeadline, type Clock, type Task } from '@starter/core';
import { formatDay, formatMinutes } from '#src/lib/format.ts';

const EFFORT_TEXT = new Map([
  ['low', 'low energy'],
  ['medium', 'medium energy'],
  ['high', 'high energy'],
]);

type Deadline = Pick<Task, 'dueDate' | 'dueTime'>;

export function describeDeadline({ dueDate, dueTime }: Deadline, clock: Clock) {
  if (dueDate === null) {
    return '';
  }
  const day = dueTime === null ? formatDay(dueDate) : `${formatDay(dueDate)}, ${dueTime}`;
  return hasMissedDeadline({ dueDate, dueTime }, clock) ? `Deadline was ${day}` : `Deadline ${day}`;
}

function describeHope({ hopedFrom, hopedUntil }: Task, today: string) {
  const last = hopedUntil ?? hopedFrom;
  if (last === null || last < today) {
    return '';
  }
  return hopedFrom === null || hopedFrom === last
    ? `hoping for ${hopedUntil === null || hopedFrom === null ? 'around ' : ''}${formatDay(last)}`
    : `hoping for ${formatDay(hopedFrom)} to ${formatDay(last)}`;
}

export function describeEffort({
  estimateMinutes,
  effort,
}: Pick<Task, 'estimateMinutes' | 'effort'>) {
  const minutes = estimateMinutes === null ? '' : `about ${formatMinutes(estimateMinutes)}`;
  return [minutes, EFFORT_TEXT.get(effort) ?? ''].filter(Boolean).join(', ');
}

export function describeTask(task: Task, { now, timeZone }: Clock) {
  const today = findLocalDate(now, timeZone);
  const { deferredUntil } = task;
  const rest =
    deferredUntil !== null && deferredUntil > today
      ? `resting until ${formatDay(deferredUntil)}`
      : '';
  return [rest, describeHope(task, today), describeEffort(task)].filter(Boolean).join(' · ');
}
