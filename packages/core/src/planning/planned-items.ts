import { addDays } from '#src/dates.ts';
import type { Workload } from '#src/suggestions/suggestions.ts';
import { isBlocked } from '#src/work/dependencies.ts';
import { isOpenTask, type Task } from '#src/work/tasks.ts';
import type { Objective, WeeklyPlan } from './plans.ts';

export interface PlannedItem extends Objective {
  readonly title: string;
  readonly isDone: boolean;
  readonly hasMoved: boolean;
}

type PlannedWork = Omit<Workload, 'plan'> & { readonly week: string };

function findPlannedItem(
  { kind, id }: Objective,
  { tasks, projects, responsibilities, week }: PlannedWork,
) {
  switch (kind) {
    case 'task': {
      return tasks.find((each) => each.id === id && !(isOpenTask(each) && isBlocked(each, tasks)));
    }
    case 'project': {
      return projects.find((each) => each.id === id);
    }
    case 'responsibility': {
      const responsibility = responsibilities.find((each) => each.id === id);
      const isDone = (responsibility?.lastDoneOn ?? '') >= addDays(week, -1);
      return responsibility && isDone
        ? { title: responsibility.title, status: 'completed' }
        : responsibility;
    }
  }
}

const isStepDone = ({ status, finishedAt }: Task, week: string) =>
  status === 'completed' && (finishedAt ?? '') >= addDays(week, -1);

const hasStepDone = (id: string, { tasks, week }: PlannedWork) =>
  tasks.some((task) => [task.projectId, task.parentId].includes(id) && isStepDone(task, week));

function describeObjective(objective: Objective, work: PlannedWork): PlannedItem | undefined {
  const item = findPlannedItem(objective, work);
  if (item === undefined || item.status === 'archived') {
    return undefined;
  }
  const isDone = item.status === 'completed';
  const hasMoved = isDone || hasStepDone(objective.id, work);
  return { ...objective, title: item.title, isDone, hasMoved };
}

export const listPlannedItems = (
  { objectives, week }: Pick<WeeklyPlan, 'objectives' | 'week'>,
  workload: Omit<Workload, 'plan'>,
): PlannedItem[] =>
  objectives
    .map((objective) => describeObjective(objective, { ...workload, week }))
    .filter((item) => item !== undefined);
