import { createResponsibilityActions } from './responsibility-actions.ts';
import { useCommands } from './useCommands.ts';

export function useResponsibilityActions() {
  const { notice, run } = useCommands();
  const { add, ...actions } = createResponsibilityActions(run);
  return { notice, add, actions };
}
