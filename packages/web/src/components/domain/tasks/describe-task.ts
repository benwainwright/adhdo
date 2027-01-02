import { findLocalDate, hasMissedDeadline, type Clock, type Task } from '@starter/core';
import { formatDay, formatMinutes } from '#src/lib/format.ts';
import { describeAllowedDays } from './day-choices.ts';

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
  if (hopedUntil === null) {
    return hopedFrom !== null && hopedFrom > today ? `not before ${formatDay(hopedFrom)}` : '';
  }
  if (hopedUntil < today) {
    return '';
  }
  if (hopedFrom === null) {
    return `hoping for around ${formatDay(hopedUntil)}`;
  }
  return hopedFrom === hopedUntil
    ? `hoping for ${formatDay(hopedUntil)}`
    : `hoping for ${formatDay(hopedFrom)} to ${formatDay(hopedUntil)}`;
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
  const days = describeAllowedDays(task.allowedDays);
  return [rest, describeHope(task, today), days, describeEffort(task)].filter(Boolean).join(' · ');
}
