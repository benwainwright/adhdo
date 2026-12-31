import { addDays, findLocalDate, type Clock } from '#src/dates.ts';
import { listPlanCandidates } from '#src/suggestions/candidates.ts';
import { buildMenu, isWithinCapacity, LONGEST_MENU } from '#src/suggestions/menu.ts';
import type { Suggestion, Workload } from '#src/suggestions/suggestions.ts';
import { findDeadlineRisks } from '#src/work/deadlines.ts';
import {
  findPlanWeek,
  MOST_OBJECTIVES,
  type Mode,
  type Objective,
  type WeeklyPlan,
} from './plans.ts';

const RECOVERY_SIZE = 2;
const STEADY_SIZE = 4;
const MOMENTUM_SIZE = 6;
const MOMENTUM_THINGS_A_DAY = 2;
const DAYS_TO_SUNDAY = 6;

export const findMenuSize = (mode: Mode | undefined) =>
  mode === 'recovery' ? RECOVERY_SIZE : LONGEST_MENU;

function findUsualSize(mode: Mode) {
  if (mode === 'recovery') {
    return RECOVERY_SIZE;
  }
  return mode === 'steady' ? STEADY_SIZE : MOMENTUM_SIZE;
}

const findRoomInDays = (mode: Mode, freeDays: number) =>
  freeDays * (mode === 'momentum' ? MOMENTUM_THINGS_A_DAY : 1);

export const isKeptSmall = (mode: Mode, freeDays: number | undefined) =>
  freeDays !== undefined && findRoomInDays(mode, freeDays) < findUsualSize(mode);

const findPlanSize = (mode: Mode, freeDays = Infinity) =>
  Math.min(findUsualSize(mode), findRoomInDays(mode, freeDays));

const isDueBy = ({ source }: Suggestion, date: string) =>
  source.kind === 'task' && source.task.dueDate !== null && source.task.dueDate <= date;

interface PlanOptions {
  readonly workload: Workload;
  readonly mode: Mode;
  readonly freeDays?: number | undefined;
}

export function preparePlan(
  { workload, mode, freeDays }: PlanOptions,
  clock: Clock,
): readonly Suggestion[] {
  const capacity = { energy: mode === 'recovery' ? 'low' : 'high', minutes: null } as const;
  const lastDay = addDays(findPlanWeek(findLocalDate(clock.now, clock.timeZone)), DAYS_TO_SUNDAY);
  const atRisk = new Set(findDeadlineRisks(workload, clock).map(({ id }) => id));
  const candidates = listPlanCandidates(workload, clock);
  const due = candidates.filter(
    (candidate) => atRisk.has(candidate.id) || isDueBy(candidate, lastDay),
  );
  const ranked = candidates.filter((candidate) => isWithinCapacity(candidate, capacity));
  return buildMenu(due.slice(0, MOST_OBJECTIVES), { ranked, most: findPlanSize(mode, freeDays) });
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
