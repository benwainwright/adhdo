import { z } from 'zod';
import { addDays, localDate } from '#src/dates.ts';
import { notes } from '#src/work/tasks.ts';

export const MODES = ['recovery', 'steady', 'momentum'] as const;
export const MOST_OBJECTIVES = 12;

const isMonday = (date: string) => new Date(date).getUTCDay() === 1;
export const planWeek = localDate.refine(isMonday);

const objective = z.object({
  kind: z.enum(['task', 'responsibility', 'project']),
  id: z.uuid(),
});
export type Objective = z.infer<typeof objective>;

export const planDetails = z.object({
  mode: z.enum(MODES),
  objectives: z.array(objective).max(MOST_OBJECTIVES),
  reflection: notes,
});
export type PlanDetails = z.infer<typeof planDetails>;
export type Mode = PlanDetails['mode'];

export const weeklyPlan = planDetails.extend({ week: planWeek });
export type WeeklyPlan = z.infer<typeof weeklyPlan>;

export const latestPlan = z.object({ plan: weeklyPlan.nullable() });

export const findPlanWeek = (today: string) => addDays(today, 1 - new Date(today).getUTCDay());

export const findCurrentPlan = (plan: WeeklyPlan | null, today: string) =>
  plan?.week === findPlanWeek(today) ? plan : undefined;
