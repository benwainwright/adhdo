import { findLocalDate, type Clock } from '#src/dates.ts';
import { findCurrentPlan } from '#src/planning/plans.ts';
import { isOpenTask } from '#src/work/deadlines.ts';
import type { Task } from '#src/work/tasks.ts';
import type { Workload } from './suggestions.ts';

export interface Situation extends Workload {
  readonly clock: Clock;
  readonly today: string;
  readonly planned: ReadonlySet<string>;
}

export function describeSituation(workload: Workload, clock: Clock): Situation {
  const today = findLocalDate(clock.now, clock.timeZone);
  const objectives = findCurrentPlan(workload.plan ?? null, today)?.objectives ?? [];
  return { ...workload, clock, today, planned: new Set(objectives.map(({ id }) => id)) };
}

export const isPlanned = (
  { id, projectId, parentId }: Task,
  { planned }: Pick<Situation, 'planned'>,
) => [id, projectId, parentId].some((each) => each !== null && planned.has(each));

function isRestingUntilLater({ status, deferredUntil, hopedFrom }: Task, today: string) {
  const isLater = [deferredUntil, hopedFrom].some((date) => date !== null && date > today);
  return status !== 'available' || isLater;
}

export function isReady(task: Task, { tasks, projects, today }: Situation) {
  const parent = tasks.find(({ id }) => id === task.parentId);
  const project = projects.find(({ id }) => id === task.projectId);
  return (
    !isRestingUntilLater(task, today) &&
    (parent === undefined || !isRestingUntilLater(parent, today)) &&
    (project === undefined || project.status === 'active') &&
    tasks.every((other) => other.parentId !== task.id || !isOpenTask(other))
  );
}
