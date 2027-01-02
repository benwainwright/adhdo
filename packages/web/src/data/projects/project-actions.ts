import {
  findProjectStatus,
  type Project,
  type ProjectChange,
  type ProjectDetails,
} from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import type { Outcome, Run } from '#src/data/useCommands.ts';

function describeDone({ kind }: ProjectChange) {
  switch (kind) {
    case 'pause': {
      return 'Paused. It’ll be here when you want it.';
    }
    case 'resume': {
      return 'Back with your active projects.';
    }
    case 'keep': {
      return 'Good to know. It stays with your active projects.';
    }
    case 'complete': {
      return 'Finished. That’s a big one.';
    }
    case 'archive': {
      return 'Deleted. It’s at the bottom of Projects if you want it back.';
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

const createUpdate = (run: Run) => {
  const update = async (project: Project, change: ProjectChange): Promise<Outcome> =>
    run({
      send: () =>
        client.api.projects[':id'].changes.$post({ param: { id: project.id }, json: change }),
      done: describeDone(change),
      ...(change.kind !== 'keep' && { undo: () => void update(project, findReverse(project)) }),
      expect: (cache) => {
        const movedAt = new Date().toISOString();
        updateCached(cache, { ...project, status: findProjectStatus(change), movedAt });
      },
    });
  return update;
};

export const createProjectActions = (run: Run) => ({
  update: createUpdate(run),
  save: (project: Project, details: ProjectDetails) =>
    run({
      send: () => client.api.projects[':id'].$put({ param: { id: project.id }, json: details }),
      done: 'Saved.',
      expect: (cache) => {
        updateCached(cache, { ...project, ...details });
      },
    }),
  add: (details: ProjectDetails) =>
    run({
      send: (findId) =>
        client.api.projects.$post({ json: { ...details, id: findId({ project: details }) } }),
      done: 'Added. What’s the first small step?',
    }),
});
