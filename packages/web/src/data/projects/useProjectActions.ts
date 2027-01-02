import { createTaskActions } from '#src/data/tasks/task-actions.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { createProjectActions } from './project-actions.ts';

export function useProjectActions() {
  const { notice, run } = useCommands();
  const { add, ...actions } = createProjectActions(run);
  return { notice, add, actions: { ...actions, steps: createTaskActions(run) } };
}
