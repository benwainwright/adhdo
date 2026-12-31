import type { WeeklyPlan } from '@starter/core';
import { client } from '#src/data/client.ts';
import type { Command, Outcome, Run } from '#src/data/useCommands.ts';

interface Adjustment {
  readonly previous: WeeklyPlan;
  readonly done: string;
}

export interface PlanActions {
  readonly save: (plan: WeeklyPlan) => Promise<Outcome>;
  readonly update: (plan: WeeklyPlan, adjustment: Adjustment) => Promise<Outcome>;
}

export function createPlanActions(run: Run): PlanActions {
  const savePlan = (
    { week, ...details }: WeeklyPlan,
    said: Pick<Command, 'done' | 'undo'>,
  ): Promise<Outcome> =>
    run({
      send: () => client.api.plans[':week'].$put({ param: { week }, json: details }),
      expect: (cache) => {
        cache.setQueryData(['plan'], { ...details, week });
      },
      ...said,
    });
  return {
    save: (plan) =>
      savePlan(plan, {
        done:
          plan.objectives.length === 0
            ? 'An empty week, on purpose. Enjoy it.'
            : 'That’s your week. You can change it whenever you like.',
      }),
    update: (plan, { previous, done }) =>
      savePlan(plan, {
        done,
        undo: () => void savePlan(previous, { done: 'Back to how it was.' }),
      }),
  };
}
