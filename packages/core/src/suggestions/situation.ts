import { findLocalDate, type Clock } from '#src/dates.ts';
import { findCurrentPlan, findPlanWeek, findSunday } from '#src/planning/plans.ts';
import { isOpenBetween } from '#src/work/allowed-days.ts';
import { isOpenTask } from '#src/work/deadlines.ts';
import type { Task } from '#src/work/tasks.ts';
import type { Workload } from './suggestions.ts';

export interface Situation extends Workload {
  readonly clock: Clock;
  readonly today: string;
  readonly lastDay: string;
  readonly planned: ReadonlySet<string>;
}

export function describeSituation(workload: Workload, clock: Clock): Situation {
  const today = findLocalDate(clock.now, clock.timeZone);
  const objectives = findCurrentPlan(workload.plan ?? null, today)?.objectives ?? [];
  const planned = new Set(objectives.map(({ id }) => id));
  return { ...workload, clock, today, lastDay: today, planned };
}

export function describePlanSituation(workload: Workload, clock: Clock): Situation {
  const situation = describeSituation(workload, clock);
  return { ...situation, lastDay: findSunday(findPlanWeek(situation.today)) };
}

export const isPlanned = (
  { id, projectId, parentId }: Task,
  { planned }: Pick<Situation, 'planned'>,
) => [id, projectId, parentId].some((each) => each !== null && planned.has(each));

const isOpen = (task: Task, { today, lastDay }: Situation) =>
  task.status === 'available' &&
  (task.deferredUntil === null || task.deferredUntil <= today) &&
  isOpenBetween(task, { first: today, last: lastDay });

export function isReady(task: Task, situation: Situation) {
  const { tasks, projects } = situation;
  const parent = tasks.find(({ id }) => id === task.parentId);
  const project = projects.find(({ id }) => id === task.projectId);
  return (
    isOpen(task, situation) &&
    (parent === undefined || isOpen(parent, situation)) &&
    (project === undefined || project.status === 'active') &&
    tasks.every((other) => other.parentId !== task.id || !isOpenTask(other))
  );
}
