import { useCommands } from '#src/data/useCommands.ts';
import { createResponsibilityActions } from './responsibility-actions.ts';

export function useResponsibilityActions() {
  const { notice, run } = useCommands();
  const { add, ...actions } = createResponsibilityActions(run);
  return { notice, add, actions };
}
