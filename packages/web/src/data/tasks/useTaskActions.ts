import { useCommands } from '#src/data/useCommands.ts';
import { createTaskActions } from './task-actions.ts';

export function useTaskActions() {
  const { notice, run } = useCommands();
  const { add, ...actions } = createTaskActions(run);
  return { notice, add, actions };
}
