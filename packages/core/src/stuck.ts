import { countDaysBetween } from './dates.ts';
import { DEFERRALS_BEFORE_ASKING } from './deferrals.ts';
import type { Project } from './projects.ts';
import { describeSituation, isPlanned, isReady, type Situation } from './situation.ts';
import type { Workload } from './suggestions.ts';
import type { Clock, Task } from './tasks.ts';

const TASK_DAYS_BEFORE_ASKING = 42;
const PROJECT_DAYS_BEFORE_ASKING = 28;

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

const isStuckProject = ({ id, status, movedAt }: Project, { planned, today }: Situation) =>
  status === 'active' &&
  !planned.has(id) &&
  countDaysBetween(findDay(movedAt), today) >= PROJECT_DAYS_BEFORE_ASKING;

export function listStuck(workload: Workload, clock: Clock): StuckItem[] {
  const situation = describeSituation(workload, clock);
  const tasks = workload.tasks
    .filter((task) => isStuckTask(task, situation))
    .map((task) => ({
      kind: 'task' as const,
      id: task.id,
      title: task.title,
      since: findLastConsidered(task),
      isPutOff: isPutOff(task),
      task,
    }));
  const projects = workload.projects
    .filter((project) => isStuckProject(project, situation))
    .map((project) => ({
      kind: 'project' as const,
      id: project.id,
      title: project.title,
      since: findDay(project.movedAt),
      project,
    }));
  return [...tasks, ...projects].toSorted((first, second) =>
    first.since.localeCompare(second.since),
  );
}
