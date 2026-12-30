import type { Task, TaskChange, TaskDetails } from '@starter/core';
import { useKnownProjects } from '#src/known-projects.ts';
import { usePanels } from '#src/usePanels.ts';

export interface TaskActions {
  readonly update: (task: Task, change: TaskChange) => Promise<'saved' | 'failed'>;
  readonly save: (task: Task, details: TaskDetails) => Promise<'saved' | 'failed'>;
}

export function useTaskCard(task: Task, actions: TaskActions) {
  const { panel, leave, switchTo } = usePanels<'defer' | 'edit' | 'more'>();
  const project = useKnownProjects().findProject(task.projectId);

  const run = (change: TaskChange) => {
    leave();
    void actions.update(task, change);
  };

  const save = async (details: TaskDetails) => {
    if ((await actions.save(task, details)) === 'saved') {
      leave();
    }
  };

  return {
    panel,
    projectText: project ? `Part of ${project.title}` : '',
    leave,
    run,
    save,
    switchTo,
  };
}
