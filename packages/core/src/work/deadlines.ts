import { countDaysBetween, findLocalDate, type Clock } from '#src/dates.ts';
import type { Workload } from '#src/suggestions/suggestions.ts';
import { isBlocked, listStartingPoints } from './dependencies.ts';
import { isOpenTask, type Task } from './tasks.ts';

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

export function findNextStep({ id }: Pick<Task, 'id'>, tasks: readonly Task[]) {
  const steps = tasks.filter((task) => task.parentId === id && isOpenTask(task));
  return steps.find((step) => !isBlocked(step, tasks)) ?? steps[0];
}

export const isWorthStarting = (task: Task, tasks: readonly Task[]) =>
  task.status === 'available' &&
  findNoticeDays(task) !== QUICK_NOTICE &&
  findNextStep(task, tasks) === undefined;

export interface Deadline {
  readonly task: Task;
  readonly daysLeft: number;
  readonly usableDaysLeft: number;
}

export function listDeadlines(
  { tasks, fullDays = [] }: Pick<Workload, 'tasks' | 'fullDays'>,
  { now, timeZone }: Clock,
): readonly Deadline[] {
  const today = findLocalDate(now, timeZone);
  const describeDeadline = (task: Task, dueDate: string) => {
    const daysLeft = countDaysBetween(today, dueDate);
    const fullDaysLeft = fullDays.filter((date) => date >= today && date <= dueDate);
    return { task, daysLeft, usableDaysLeft: daysLeft - fullDaysLeft.length };
  };
  return tasks
    .filter((task) => isOpenTask(task))
    .flatMap((task) => (task.dueDate === null ? [] : describeDeadline(task, task.dueDate)))
    .toSorted((first, second) => first.daysLeft - second.daysLeft);
}

export function findDeadlineRisks(
  workload: Pick<Workload, 'tasks' | 'fullDays'>,
  clock: Clock,
): readonly Task[] {
  const risks = listDeadlines(workload, clock)
    .filter(({ task, usableDaysLeft }) => usableDaysLeft <= findNoticeDays(task))
    .flatMap(({ task }) => listStartingPoints(task, workload.tasks));
  return [...new Set(risks)];
}
