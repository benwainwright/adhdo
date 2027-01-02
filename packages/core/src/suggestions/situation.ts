import { findLocalDate, type Clock } from '#src/dates.ts';
import { findCurrentPlan, findPlanWeek, findSunday } from '#src/planning/plans.ts';
import { isOpenBetween } from '#src/work/allowed-days.ts';
import { isBlocked } from '#src/work/dependencies.ts';
import { isOpenTask, type Task } from '#src/work/tasks.ts';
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

export type Hold =
  | 'deadline-risk'
  | 'waiting'
  | 'finished'
  | 'blocked'
  | 'deferred'
  | 'not-yet'
  | 'parent'
  | 'project'
  | 'steps'
  | 'put-off';

function findOwnHold(task: Task, { today, lastDay, tasks }: Situation): Hold | null {
  if (task.status !== 'available') {
    return task.status === 'waiting' ? 'waiting' : 'finished';
  }
  if (isBlocked(task, tasks)) {
    return 'blocked';
  }
  if (task.deferredUntil !== null && task.deferredUntil > today) {
    return 'deferred';
  }
  return isOpenBetween(task, { first: today, last: lastDay }) ? null : 'not-yet';
}

export function findHold(task: Task, situation: Situation): Hold | null {
  const { tasks, projects } = situation;
  const own = findOwnHold(task, situation);
  if (own !== null) {
    return own;
  }
  const parent = tasks.find(({ id }) => id === task.parentId);
  if (parent !== undefined && findOwnHold(parent, situation) !== null) {
    return 'parent';
  }
  const project = projects.find(({ id }) => id === task.projectId);
  if (project !== undefined && project.status !== 'active') {
    return 'project';
  }
  return tasks.some((other) => other.parentId === task.id && isOpenTask(other)) ? 'steps' : null;
}

export const isReady = (task: Task, situation: Situation) => findHold(task, situation) === null;
