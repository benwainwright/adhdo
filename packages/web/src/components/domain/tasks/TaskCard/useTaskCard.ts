import type { Task, TaskChange, TaskDetails } from '@starter/core';
import { useState } from 'react';

export interface TaskActions {
  readonly update: (task: Task, change: TaskChange) => Promise<'saved' | 'failed'>;
  readonly save: (task: Task, details: TaskDetails) => Promise<'saved' | 'failed'>;
}

export function useTaskCard(task: Task, actions: TaskActions) {
  type Panel = 'none' | 'defer' | 'edit' | 'more';
  const [panel, setPanel] = useState<Panel>('none');

  const leave = () => {
    setPanel('none');
  };

  const run = (change: TaskChange) => {
    leave();
    void actions.update(task, change);
  };

  const save = async (details: TaskDetails) => {
    if ((await actions.save(task, details)) === 'saved') {
      leave();
    }
  };

  const switchTo = (next: Panel) => () => {
    setPanel((current) => (current === next ? 'none' : next));
  };

  return { panel, leave, run, save, switchTo };
}
