import { createSort } from './inbox/create-sort.ts';
import { createProjectActions } from './projects/project-actions.ts';
import { createTaskActions } from './tasks/task-actions.ts';
import { useCommands } from './useCommands.ts';

export function useDetailsActions() {
  const { notice, run } = useCommands();
  return {
    notice,
    actions: {
      tasks: createTaskActions(run),
      projects: createProjectActions(run),
      sort: createSort(run),
    },
  };
}

export type DetailsActions = ReturnType<typeof useDetailsActions>['actions'];
