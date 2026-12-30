import {
  findSteps,
  isMissingStep,
  type Project,
  type ProjectChange,
  type ProjectDetails,
  type Task,
  type TaskDetails,
} from '@starter/core';
import { usePanels } from '#src/usePanels.ts';

type Saved = Promise<'saved' | 'failed'>;

export interface ProjectActions {
  readonly update: (project: Project, change: ProjectChange) => Saved;
  readonly save: (project: Project, details: ProjectDetails) => Saved;
  readonly steps: {
    readonly add: (details: TaskDetails) => Saved;
    readonly update: (task: Task, change: { readonly kind: 'complete' }) => Saved;
  };
}

export interface ProjectCardProperties {
  readonly project: Project;
  readonly tasks: readonly Task[];
  readonly actions: ProjectActions;
}

export function useProjectCard({ project, tasks, actions }: ProjectCardProperties) {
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
    finishStep: (task: Task) => {
      void actions.steps.update(task, { kind: 'complete' });
    },
  };
}
