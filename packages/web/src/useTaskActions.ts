import { createTaskActions } from './task-actions.ts';
import { useCommands } from './useCommands.ts';

export function useTaskActions() {
  const { notice, run } = useCommands();
  const { add, ...actions } = createTaskActions(run);
  return { notice, add, actions };
}
