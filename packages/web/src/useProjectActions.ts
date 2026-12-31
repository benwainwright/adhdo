import type { ProjectDetails } from '@starter/core';
import { client } from './client.ts';
import { createProjectActions } from './project-actions.ts';
import { createTaskActions } from './task-actions.ts';
import { useCommands } from './useCommands.ts';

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
