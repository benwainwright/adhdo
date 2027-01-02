import { findHeldDeadline, listBlockers, type Clock, type Task } from '@starter/core';
import { describeDeadline } from './describe-task.ts';

export function describeWait(task: Task, tasks: readonly Task[]) {
  const [first, ...rest] = listBlockers(task, tasks);
  if (first === undefined) {
    return '';
  }
  const more = rest.length === 0 ? '' : ` and ${String(rest.length)} more`;
  return `After “${first.title}”${more}`;
}

interface Surroundings {
  readonly tasks: readonly Task[];
  readonly clock: Clock;
}

export function describeNeed(task: Task, { tasks, clock }: Surroundings) {
  const held = findHeldDeadline(task, tasks);
  return held === undefined ? '' : `Needed for “${held.title}”. ${describeDeadline(held, clock)}`;
}
