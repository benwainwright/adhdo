import {
  findCurrentPlan,
  findLocalDate,
  findPlanWeek,
  type Clock,
  type Mode,
  type WeeklyPlan,
} from '@starter/core';
import type { Outcome } from '#src/data/useCommands.ts';
import type { WeekData } from '#src/data/week/useWeekData.ts';
import { useAdding } from '#src/hooks/useAdding.ts';
import { listPlanned } from './list-entries.ts';

export interface WeekPlanOptions {
  readonly data: WeekData;
  readonly clock: Clock;
  readonly usualMode?: Mode;
  readonly freeDays?: number | undefined;
  readonly savePlan: (plan: WeeklyPlan) => Promise<Outcome>;
}

export function useWeekPlan({ data, clock, savePlan }: WeekPlanOptions) {
  const { isAdding, open, leave, save } = useAdding(savePlan);
  const today = findLocalDate(clock.now, clock.timeZone);
  const plan = findCurrentPlan(data.plan ?? null, today);
  return {
    week: findPlanWeek(today),
    plan,
    entries: plan ? listPlanned(plan, data) : [],
    isPlanning: isAdding || plan === undefined,
    open,
    leave: plan && leave,
    save,
  };
}
