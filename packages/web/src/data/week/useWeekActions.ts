import { createProjectActions } from '#src/data/projects/project-actions.ts';
import { createTaskActions } from '#src/data/tasks/task-actions.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { createPlanActions } from './plan-actions.ts';

export function useWeekActions() {
  const { notice, run } = useCommands();
  return {
    notice,
    actions: {
      tasks: createTaskActions(run),
      projects: createProjectActions(run),
      plans: createPlanActions(run),
    },
  };
}
