import { listCandidates } from './candidates.ts';
import { addDays, findLocalDate } from './dates.ts';
import { buildMenu, isWithinCapacity, LONGEST_MENU } from './menu.ts';
import {
  findPlanWeek,
  MOST_OBJECTIVES,
  type Mode,
  type Objective,
  type WeeklyPlan,
} from './plans.ts';
import type { Suggestion, Workload } from './suggestions.ts';
import type { Clock } from './tasks.ts';

const RECOVERY_SIZE = 2;
const STEADY_SIZE = 4;
const MOMENTUM_SIZE = 6;
const DAYS_TO_SUNDAY = 6;

export const findMenuSize = (mode: Mode | undefined) =>
  mode === 'recovery' ? RECOVERY_SIZE : LONGEST_MENU;

function findPlanSize(mode: Mode) {
  if (mode === 'recovery') {
    return RECOVERY_SIZE;
  }
  return mode === 'steady' ? STEADY_SIZE : MOMENTUM_SIZE;
}

const isDueBy = ({ source }: Suggestion, date: string) =>
  source.kind === 'task' && source.task.dueDate !== null && source.task.dueDate <= date;

export function preparePlan(
  { workload, mode }: { readonly workload: Workload; readonly mode: Mode },
  clock: Clock,
): readonly Suggestion[] {
  const capacity = { energy: mode === 'recovery' ? 'low' : 'high', minutes: null } as const;
  const lastDay = addDays(findPlanWeek(findLocalDate(clock.now, clock.timeZone)), DAYS_TO_SUNDAY);
  const candidates = listCandidates(workload, clock);
  const due = candidates.filter((candidate) => isDueBy(candidate, lastDay));
  const ranked = candidates.filter((candidate) => isWithinCapacity(candidate, capacity));
  return buildMenu(due.slice(0, MOST_OBJECTIVES), { ranked, most: findPlanSize(mode) });
}

export interface PlannedItem extends Objective {
  readonly title: string;
  readonly isDone: boolean;
}

function findPlannedItem(
  { kind, id }: Objective,
  { tasks, projects, responsibilities, week }: Omit<Workload, 'plan'> & { readonly week: string },
) {
  switch (kind) {
    case 'task': {
      const task = tasks.find((each) => each.id === id);
      return task && { title: task.title, status: task.status };
    }
    case 'project': {
      const project = projects.find((each) => each.id === id);
      return project && { title: project.title, status: project.status };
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

export const listPlannedItems = (
  { objectives, week }: Pick<WeeklyPlan, 'objectives' | 'week'>,
  workload: Omit<Workload, 'plan'>,
): PlannedItem[] =>
  objectives.flatMap((objective) => {
    const item = findPlannedItem(objective, { ...workload, week });
    return item === undefined || item.status === 'archived'
      ? []
      : { ...objective, title: item.title, isDone: item.status === 'completed' };
  });
