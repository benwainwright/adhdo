import { countDaysBetween, type Clock } from '#src/dates.ts';
import { listPlanCandidates } from '#src/suggestions/candidates.ts';
import type { Suggestion, Workload } from '#src/suggestions/suggestions.ts';
import type { Task } from '#src/work/tasks.ts';
import { listPlannedItems, type PlannedItem } from './planned-items.ts';
import {
  findCurrentPlan,
  findPreviousPlan,
  findSunday,
  MOST_OBJECTIVES,
  type WeeklyPlan,
} from './plans.ts';

const MOMENTS = [
  { moment: 'progress', from: 2, until: 3 },
  { moment: 'wrap-up', from: 4, until: 5 },
] as const;

export interface WeekRecord extends Workload {
  readonly finished: readonly Task[];
}

interface WeekSummary {
  readonly total: number;
  readonly moved: readonly PlannedItem[];
  readonly leftovers: readonly PlannedItem[];
}

export interface WeekCheck extends WeekSummary {
  readonly moment: 'progress' | 'wrap-up';
  readonly plan: WeeklyPlan;
}

const listItems = (plan: WeeklyPlan, { tasks, finished, ...record }: WeekRecord) =>
  listPlannedItems(plan, { ...record, tasks: [...tasks, ...finished] });

function summariseWeek(plan: WeeklyPlan, record: WeekRecord): WeekSummary {
  const items = listItems(plan, record);
  return {
    total: items.length,
    moved: items.filter(({ hasMoved }) => hasMoved),
    leftovers: items.filter(({ isDone }) => !isDone),
  };
}

function findMoment({ week, checkedOn }: WeeklyPlan, today: string) {
  const day = countDaysBetween(week, today);
  const found = MOMENTS.find(({ from, until }) => from <= day && day <= until);
  const isAnswered =
    found !== undefined && checkedOn !== null && countDaysBetween(week, checkedOn) >= found.from;
  return isAnswered ? undefined : found?.moment;
}

export function findWeekCheck(record: WeekRecord, today: string): WeekCheck | undefined {
  const plan = findCurrentPlan(record.plan ?? null, today);
  const moment = plan && findMoment(plan, today);
  if (plan === undefined || moment === undefined) {
    return undefined;
  }
  const summary = summariseWeek(plan, record);
  return summary.total === 0 ? undefined : { moment, plan, ...summary };
}

export function shortenPlan(plan: WeeklyPlan, record: WeekRecord): WeeklyPlan | undefined {
  const lastDay = findSunday(plan.week);
  const due = new Set(
    record.tasks
      .filter(({ dueDate }) => dueDate !== null && dueDate <= lastDay)
      .map(({ id }) => id),
  );
  const items = listItems(plan, record);
  const optional = items.filter(({ id, isDone }) => !isDone && !due.has(id));
  if (optional.length === 0) {
    return undefined;
  }
  const dropped = new Set(optional.slice(Math.floor(optional.length / 2)).map(({ id }) => id));
  return { ...plan, objectives: plan.objectives.filter(({ id }) => !dropped.has(id)) };
}

export function findExtra(workload: Workload, clock: Clock): Suggestion | undefined {
  const objectives = workload.plan?.objectives ?? [];
  const planned = new Set(objectives.map(({ id }) => id));
  return objectives.length >= MOST_OBJECTIVES
    ? undefined
    : listPlanCandidates({ ...workload, plan: null }, clock).find(
        ({ id, bundle }) => !planned.has(id) && !planned.has(bundle),
      );
}

type Pace = 'stopped' | 'slower' | 'steady' | 'finished';

function findPace({ total, moved }: WeekSummary): Pace {
  if (total === moved.length) {
    return total === 0 ? 'steady' : 'finished';
  }
  if (moved.length === 0) {
    return 'stopped';
  }
  return moved.length < total / 2 ? 'slower' : 'steady';
}

function describeLastWeek(plan: WeeklyPlan, record: WeekRecord) {
  const summary = summariseWeek(plan, record);
  const pace = findPace(summary);
  return {
    pace,
    most: pace === 'slower' ? summary.moved.length + 1 : undefined,
    carried: plan.carried,
    leftovers: summary.leftovers,
  };
}

export function findLastWeek(record: WeekRecord, week: string) {
  const plan = findPreviousPlan(record.plan ?? null, week);
  return plan && describeLastWeek(plan, record);
}
