import { countDaysBetween, type Clock } from '#src/dates.ts';
import {
  describeSituation,
  isPlanned,
  isReady,
  type Situation,
} from '#src/suggestions/situation.ts';
import type { Workload } from '#src/suggestions/suggestions.ts';
import { DEFERRALS_BEFORE_ASKING } from './deferrals.ts';
import { isBlocked } from './dependencies.ts';
import type { Project } from './projects.ts';
import type { Task } from './tasks.ts';

const TASK_DAYS_BEFORE_ASKING = 21;
const PROJECT_DAYS_BEFORE_ASKING = 28;
const WAITING_DAYS_BEFORE_ASKING = 14;

interface Stuck {
  readonly id: string;
  readonly title: string;
  readonly since: string;
}

export type StuckItem = Stuck &
  (
    | { readonly kind: 'task'; readonly task: Task; readonly isPutOff: boolean }
    | { readonly kind: 'project'; readonly project: Project }
  );

const findDay = (instant: string) => instant.slice(0, 'yyyy-mm-dd'.length);

function findLastConsidered({ consideredAt, deferredUntil, hopedFrom }: Task) {
  let latest = findDay(consideredAt);
  for (const date of [deferredUntil, hopedFrom]) {
    latest = date !== null && date > latest ? date : latest;
  }
  return latest;
}

const isPutOff = ({ timesDeferred }: Task) => timesDeferred >= DEFERRALS_BEFORE_ASKING;

export const isStuckTask = (task: Task, situation: Situation) =>
  task.dueDate === null &&
  !isPlanned(task, situation) &&
  isReady(task, situation) &&
  (isPutOff(task) ||
    countDaysBetween(findLastConsidered(task), situation.today) >= TASK_DAYS_BEFORE_ASKING);

export const isPutOffTask = (task: Task, situation: Situation) =>
  isPutOff(task) && isStuckTask(task, situation);

const isStuckProject = ({ id, status, movedAt }: Project, { planned, today }: Situation) =>
  status === 'active' &&
  !planned.has(id) &&
  countDaysBetween(findDay(movedAt), today) >= PROJECT_DAYS_BEFORE_ASKING;

function isWaitingTask(task: Task, { projects, tasks, today }: Situation) {
  const project = projects.find(({ id }) => id === task.projectId);
  return (
    task.status === 'waiting' &&
    !isBlocked(task, tasks) &&
    (project === undefined || project.status === 'active') &&
    countDaysBetween(findLastConsidered(task), today) >= WAITING_DAYS_BEFORE_ASKING
  );
}

const isPausedProject = ({ status, movedAt }: Project, { today }: Situation) =>
  status === 'paused' && countDaysBetween(findDay(movedAt), today) >= PROJECT_DAYS_BEFORE_ASKING;

const describeTask = (task: Task): StuckItem => ({
  kind: 'task',
  id: task.id,
  title: task.title,
  since: findLastConsidered(task),
  isPutOff: isPutOff(task),
  task,
});

const describeProject = (project: Project): StuckItem => ({
  kind: 'project',
  id: project.id,
  title: project.title,
  since: findDay(project.movedAt),
  project,
});

const sortOldestFirst = (items: readonly StuckItem[]) =>
  items.toSorted((first, second) => first.since.localeCompare(second.since));

export function listStuck(workload: Workload, clock: Clock): StuckItem[] {
  const situation = describeSituation(workload, clock);
  const tasks = workload.tasks.filter((task) => isStuckTask(task, situation));
  const projects = workload.projects.filter((project) => isStuckProject(project, situation));
  return sortOldestFirst([
    ...tasks.map((task) => describeTask(task)),
    ...projects.map((project) => describeProject(project)),
  ]);
}

export function listStuckOrAside(workload: Workload, clock: Clock): StuckItem[] {
  const situation = describeSituation(workload, clock);
  const tasks = workload.tasks.filter((task) => isWaitingTask(task, situation));
  const projects = workload.projects.filter((project) => isPausedProject(project, situation));
  return sortOldestFirst([
    ...listStuck(workload, clock),
    ...tasks.map((task) => describeTask(task)),
    ...projects.map((project) => describeProject(project)),
  ]);
}
