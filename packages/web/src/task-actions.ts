import type { Task, TaskChange, TaskDetails } from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from './client.ts';
import { describeDone, findReverse, updateTask } from './task-changes.ts';
import type { Run } from './useCommands.ts';

const FIRST_STEP_MINUTES = 10;

const updateOpen = (cache: QueryClient, update: (task: Task) => Task[]) =>
  cache.setQueryData<Task[]>(['tasks'], (tasks) => tasks?.flatMap((task) => update(task)));

const createUpdate = (run: Run) => {
  const update = async (task: Task, change: TaskChange): Promise<'saved' | 'failed'> =>
    run({
      send: () => client.api.tasks[':id'].changes.$post({ param: { id: task.id }, json: change }),
      done: describeDone(task, change),
      ...(change.kind !== 'keep' && { undo: () => void update(task, findReverse(task)) }),
      expect: (cache) => {
        updateOpen(cache, (other) => (other.id === task.id ? updateTask(other, change) : [other]));
      },
    });
  return update;
};

export const createTaskActions = (run: Run) => ({
  update: createUpdate(run),
  save: ({ id }: Task, details: TaskDetails) =>
    run({
      send: () => client.api.tasks[':id'].$put({ param: { id }, json: details }),
      done: 'Saved.',
      expect: (cache) => {
        updateOpen(cache, (other) => [other.id === id ? { ...other, ...details } : other]);
      },
    }),
  split: ({ id }: Task, titles: readonly string[]) => {
    const steps = titles.map((title) => ({ id: crypto.randomUUID(), title }));
    return run({
      send: () => client.api.tasks[':id'].steps.$post({ param: { id }, json: { steps } }),
      done: 'Broken down. Just the first step is a good start.',
    });
  },
  start: ({ id }: Task, title: string) => {
    const step = { id: crypto.randomUUID(), title, estimateMinutes: FIRST_STEP_MINUTES };
    return run({
      send: () => client.api.tasks[':id'].steps.$post({ param: { id }, json: { steps: [step] } }),
      done: 'That’s a start. The step is with your suggestions.',
    });
  },
  add: (details: TaskDetails) =>
    run({
      send: () => client.api.tasks.$post({ json: { ...details, id: crypto.randomUUID() } }),
      done: 'Added to your tasks.',
    }),
});
