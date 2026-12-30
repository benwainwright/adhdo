import type { Task, TaskChange, TaskDetails } from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from './client.ts';
import { describeDone, findReverse, updateTask } from './task-changes.ts';
import { useCommands } from './useCommands.ts';

const updateOpen = (cache: QueryClient, update: (task: Task) => Task[]) =>
  cache.setQueryData<Task[]>(['tasks'], (tasks) => tasks?.flatMap((task) => update(task)));

export function useTaskActions() {
  const { notice, run } = useCommands();

  const update = async (task: Task, change: TaskChange): Promise<'saved' | 'failed'> =>
    run({
      send: () => client.api.tasks[':id'].changes.$post({ param: { id: task.id }, json: change }),
      done: describeDone(change),
      undo: () => void update(task, findReverse(task)),
      expect: (cache) => {
        updateOpen(cache, (other) => (other.id === task.id ? updateTask(other, change) : [other]));
      },
    });

  const save = ({ id }: Task, details: TaskDetails) =>
    run({
      send: () => client.api.tasks[':id'].$put({ param: { id }, json: details }),
      done: 'Saved.',
      expect: (cache) => {
        updateOpen(cache, (other) => [other.id === id ? { ...other, ...details } : other]);
      },
    });

  const add = (details: TaskDetails) =>
    run({
      send: () => client.api.tasks.$post({ json: { ...details, id: crypto.randomUUID() } }),
      done: 'Added to your tasks.',
    });

  return { notice, add, actions: { update, save } };
}
