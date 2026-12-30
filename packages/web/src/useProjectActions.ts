import {
  findProjectStatus,
  type Project,
  type ProjectChange,
  type ProjectDetails,
} from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from './client.ts';
import { createTaskActions } from './task-actions.ts';
import { useCommands } from './useCommands.ts';

function describeDone({ kind }: ProjectChange) {
  switch (kind) {
    case 'pause': {
      return 'Paused. It’ll be here when you want it.';
    }
    case 'resume': {
      return 'Back with your active projects.';
    }
    case 'complete': {
      return 'Finished. That’s a big one.';
    }
    case 'archive': {
      return 'Let go. It’s at the bottom of the page if you want it back.';
    }
  }
}

function findReverse({ status }: Project): ProjectChange {
  switch (status) {
    case 'active': {
      return { kind: 'resume' };
    }
    case 'paused': {
      return { kind: 'pause' };
    }
    case 'completed': {
      return { kind: 'complete' };
    }
    case 'archived': {
      return { kind: 'archive' };
    }
  }
}

const updateCached = (cache: QueryClient, changed: Project) =>
  cache.setQueryData<Project[]>(['projects'], (projects) =>
    projects?.map((project) => (project.id === changed.id ? changed : project)),
  );

export function useProjectActions() {
  const { notice, run } = useCommands();

  const update = async (project: Project, change: ProjectChange): Promise<'saved' | 'failed'> =>
    run({
      send: () =>
        client.api.projects[':id'].changes.$post({ param: { id: project.id }, json: change }),
      done: describeDone(change),
      undo: () => void update(project, findReverse(project)),
      expect: (cache) => {
        updateCached(cache, { ...project, status: findProjectStatus(change) });
      },
    });

  const save = (project: Project, details: ProjectDetails) =>
    run({
      send: () => client.api.projects[':id'].$put({ param: { id: project.id }, json: details }),
      done: 'Saved.',
      expect: (cache) => {
        updateCached(cache, { ...project, ...details });
      },
    });

  const add = (details: ProjectDetails) =>
    run({
      send: () => client.api.projects.$post({ json: { ...details, id: crypto.randomUUID() } }),
      done: 'Added. What’s the first small step?',
    });

  return { notice, add, actions: { update, save, steps: createTaskActions(run) } };
}
