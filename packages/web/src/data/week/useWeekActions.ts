import type { WeeklyPlan } from '@starter/core';
import { client } from '#src/data/client.ts';
import { createProjectActions } from '#src/data/projects/project-actions.ts';
import { createTaskActions } from '#src/data/tasks/task-actions.ts';
import { useCommands, type Run } from '#src/data/useCommands.ts';

const createSavePlan =
  (run: Run) =>
  ({ week, ...details }: WeeklyPlan) =>
    run({
      send: () => client.api.plans[':week'].$put({ param: { week }, json: details }),
      done:
        details.objectives.length === 0
          ? 'An empty week, on purpose. Enjoy it.'
          : 'That’s your week. You can change it whenever you like.',
      expect: (cache) => {
        cache.setQueryData(['plan'], { ...details, week });
      },
    });

export function useWeekActions() {
  const { notice, run } = useCommands();
  return {
    notice,
    savePlan: createSavePlan(run),
    actions: { tasks: createTaskActions(run), projects: createProjectActions(run) },
  };
}
