import type { Project, ProjectChange, TaskDetails } from '@starter/core';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { Outcome } from '#src/data/useCommands.ts';

type Saved = Promise<Outcome>;

export interface SecondLookActions {
  readonly tasks: TaskActions & { readonly add: (details: TaskDetails) => Saved };
  readonly projects: {
    readonly update: (project: Project, change: ProjectChange) => Saved;
  };
}
