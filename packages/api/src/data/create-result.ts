import type { InboxOutcome } from '@starter/core';
import { createProjectOnce } from './projects-repository.ts';
import type { Database } from './repository.ts';
import { createResponsibilityOnce } from './responsibilities-repository.ts';
import { createTaskOnce } from './tasks-repository.ts';

export function findResultId(outcome: InboxOutcome) {
  switch (outcome.kind) {
    case 'task': {
      return outcome.task.id;
    }
    case 'project': {
      return outcome.project.id;
    }
    case 'responsibility': {
      return outcome.responsibility.id;
    }
    case 'unprocessed':
    case 'note':
    case 'discarded': {
      return null;
    }
  }
}

export interface Source {
  readonly ownerId: string;
  readonly text: string;
}

export async function createResult(
  database: Database,
  { item, outcome }: { item: Source; outcome: InboxOutcome },
) {
  const { ownerId, text: originalText } = item;
  switch (outcome.kind) {
    case 'task': {
      return createTaskOnce(database, { ...outcome.task, ownerId, originalText });
    }
    case 'project': {
      return createProjectOnce(database, { ...outcome.project, ownerId });
    }
    case 'responsibility': {
      return createResponsibilityOnce(database, { ...outcome.responsibility, ownerId });
    }
    case 'unprocessed':
    case 'note':
    case 'discarded': {
      return 'nothing to create';
    }
  }
}
