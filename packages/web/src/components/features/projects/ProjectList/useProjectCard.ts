import {
  findSteps,
  isMissingStep,
  type Project,
  type ProjectChange,
  type ProjectDetails,
  type Task,
  type TaskDetails,
} from '@starter/core';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';

type Saved = Promise<Outcome>;

export interface ProjectActions {
  readonly update: (project: Project, change: ProjectChange) => Saved;
  readonly save: (project: Project, details: ProjectDetails) => Saved;
  readonly steps: SecondLookActions['tasks'];
}

export interface ProjectCardOptions {
  readonly project: Project;
  readonly tasks: readonly Task[];
  readonly actions: ProjectActions;
}

export function useProjectCard({ project, tasks, actions }: ProjectCardOptions) {
  const { panel, leave, switchTo } = usePanels<'step' | 'edit' | 'more'>();
  const leaveOnceSaved = async (saving: Saved) => {
    if ((await saving) === 'saved') {
      leave();
    }
  };
  return {
    panel,
    leave,
    switchTo,
    steps: findSteps(project, tasks),
    isMissingStep: isMissingStep(project, tasks),
    run: (kind: ProjectChange['kind']) => () => {
      leave();
      void actions.update(project, { kind });
    },
    save: (details: ProjectDetails) => leaveOnceSaved(actions.save(project, details)),
    addStep: (details: TaskDetails) => leaveOnceSaved(actions.steps.add(details)),
  };
}
