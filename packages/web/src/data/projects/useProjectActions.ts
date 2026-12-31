import type { ProjectDetails } from '@starter/core';
import { client } from '#src/data/client.ts';
import { createTaskActions } from '#src/data/tasks/task-actions.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { createProjectActions } from './project-actions.ts';

export function useProjectActions() {
  const { notice, run } = useCommands();
  const add = (details: ProjectDetails) =>
    run({
      send: (findId) =>
        client.api.projects.$post({ json: { ...details, id: findId({ project: details }) } }),
      done: 'Added. What’s the first small step?',
    });
  return {
    notice,
    add,
    actions: { ...createProjectActions(run), steps: createTaskActions(run) },
  };
}
