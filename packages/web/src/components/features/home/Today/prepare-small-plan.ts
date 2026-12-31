import {
  findLocalDate,
  findPlanWeek,
  preparePlan,
  type Clock,
  type WeeklyPlan,
  type Workload,
} from '@starter/core';

export function prepareSmallPlan(data: Workload, clock: Clock): WeeklyPlan {
  const today = findLocalDate(clock.now, clock.timeZone);
  const workload = { ...data, plan: null };
  return {
    week: findPlanWeek(today),
    mode: 'recovery',
    objectives: preparePlan({ workload, mode: 'recovery' }, clock).map(({ id, source }) => ({
      kind: source.kind,
      id,
    })),
    reflection: '',
    checkedOn: today,
    carried: [],
  };
}
