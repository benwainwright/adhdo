import { countDaysBetween, findLocalDate } from './dates.ts';
import type { Clock, Task } from './tasks.ts';

const QUICK_MINUTES = 30;
const LONG_MINUTES = 120;
const QUICK_NOTICE = 3;
const USUAL_NOTICE = 7;
const LONG_NOTICE = 14;

export function findNoticeDays({
  estimateMinutes,
  effort,
}: Pick<Task, 'estimateMinutes' | 'effort'>) {
  if (effort === 'high' || (estimateMinutes ?? 0) > LONG_MINUTES) {
    return LONG_NOTICE;
  }
  return estimateMinutes !== null && estimateMinutes <= QUICK_MINUTES ? QUICK_NOTICE : USUAL_NOTICE;
}

export const isOpenTask = ({ status }: Pick<Task, 'status'>) =>
  status === 'available' || status === 'waiting';

export function findDeadlineRisks(tasks: readonly Task[], { now, timeZone }: Clock) {
  const today = findLocalDate(now, timeZone);
  return tasks
    .filter((task) => isOpenTask(task))
    .flatMap((task) =>
      task.dueDate === null ? [] : { task, daysLeft: countDaysBetween(today, task.dueDate) },
    )
    .filter(({ task, daysLeft }) => daysLeft <= findNoticeDays(task))
    .toSorted((first, second) => first.daysLeft - second.daysLeft)
    .map(({ task }) => task);
}
