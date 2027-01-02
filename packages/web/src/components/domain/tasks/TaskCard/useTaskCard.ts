import type { Obstacle, Task, TaskChange, TaskDetails } from '@starter/core';
import { useKnownProjects } from '#src/data/projects/known-projects.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';

type Saved = Promise<Outcome>;

export interface TaskActions {
  readonly update: (task: Task, change: TaskChange) => Saved;
  readonly save: (task: Task, details: TaskDetails) => Saved;
  readonly split: (task: Task, titles: readonly string[]) => Saved;
  readonly start: (task: Task, title: string) => Saved;
}

export type TaskPanelName = 'defer' | 'edit' | 'more' | 'score' | 'split' | 'start';

export function useTaskCard(task: Task, actions: TaskActions) {
  const { panel, leave, switchTo } = usePanels<TaskPanelName>();
  const project = useKnownProjects().findProject(task.projectId);

  const leaveOnceSaved = async (saving: Saved) => {
    if ((await saving) === 'saved') {
      leave();
    }
  };

  const run = (change: TaskChange) => {
    leave();
    void actions.update(task, change);
  };

  return {
    panel,
    projectText: project ? `Part of ${project.title}` : '',
    leave,
    switchTo,
    run,
    finish: () => {
      run({ kind: 'complete' });
    },
    delay: (until: string, obstacle?: Obstacle | null) => {
      run({ kind: 'defer', until, ...(obstacle !== undefined && { obstacle }) });
    },
    save: (details: TaskDetails) => leaveOnceSaved(actions.save(task, details)),
    split: (titles: readonly string[]) => leaveOnceSaved(actions.split(task, titles)),
    start: (title: string) => leaveOnceSaved(actions.start(task, title)),
  };
}
