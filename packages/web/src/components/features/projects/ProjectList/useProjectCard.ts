import {
  findSteps,
  isBlocked,
  isMissingStep,
  type Project,
  type ProjectChange,
  type ProjectDetails,
  type Task,
  type TaskDetails,
} from '@starter/core';
import { describeWait } from '#src/components/domain/tasks/describe-dependencies.ts';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';

const FEW = 3;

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
  const { panel, leave, switchTo } = usePanels<'step' | 'edit'>();
  const leaveOnceSaved = async (saving: Saved) => {
    if ((await saving) === 'saved') {
      leave();
    }
  };
  const steps = findSteps(project, tasks);
  const ready = steps.filter((step) => !isBlocked(step, tasks));
  const blocked = steps.filter((step) => isBlocked(step, tasks));
  return {
    panel,
    leave,
    switchTo,
    steps: [...ready, ...blocked],
    limit: Math.min(ready.length, FEW),
    describeStep: (step: Task) => describeWait(step, tasks),
    isMissingStep: isMissingStep(project, tasks),
    run: (kind: ProjectChange['kind']) => () => {
      leave();
      void actions.update(project, { kind });
    },
    save: (details: ProjectDetails) => leaveOnceSaved(actions.save(project, details)),
    addStep: (details: TaskDetails) => leaveOnceSaved(actions.steps.add(details)),
  };
}
