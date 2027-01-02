import { FIRST_STEP_MINUTES, type Task, type TaskChange, type TaskDetails } from '@starter/core';
import type { QueryClient } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import type { FindId, Outcome, Run } from '#src/data/useCommands.ts';
import { describeDone, findReverse, updateTask } from './task-changes.ts';

interface StepDetails {
  readonly title: string;
  readonly estimateMinutes?: number;
}

interface FinishedChange {
  readonly task: Task;
  readonly kind: TaskChange['kind'];
}

const updateOpen = (cache: QueryClient, update: (task: Task) => Task[]) =>
  cache.setQueryData<Task[]>(['tasks'], (tasks) => tasks?.flatMap((task) => update(task)));

const addFinished = (cache: QueryClient, task: Task) =>
  cache.setQueryData<Task[]>(
    ['finished-tasks'],
    (tasks) => tasks && [task, ...tasks.filter(({ id }) => id !== task.id)],
  );

const expectFinished = (cache: QueryClient, { task, kind }: FinishedChange) => {
  const finishedAt = new Date().toISOString();
  if (kind === 'complete') {
    addFinished(cache, { ...task, status: 'completed', finishedAt });
  } else if (kind === 'archive') {
    addFinished(cache, { ...task, status: 'archived', finishedAt });
  }
};

const createUpdate = (run: Run) => {
  const update = async (task: Task, change: TaskChange): Promise<Outcome> =>
    run({
      send: () => client.api.tasks[':id'].changes.$post({ param: { id: task.id }, json: change }),
      done: describeDone(task, change),
      ...(change.kind !== 'keep' && { undo: () => void update(task, findReverse(task, change)) }),
      expect: (cache) => {
        updateOpen(cache, (other) => (other.id === task.id ? updateTask(other, change) : [other]));
        expectFinished(cache, { task, kind: change.kind });
      },
    });
  return update;
};

const createSteps = (parentId: string, steps: readonly StepDetails[]) => (findId: FindId) =>
  client.api.tasks[':id'].steps.$post({
    param: { id: parentId },
    json: {
      steps: steps.map((step, index) => ({ ...step, id: findId({ parentId, index, step }) })),
    },
  });

const createStepActions = (run: Run) => ({
  split: ({ id }: Task, titles: readonly string[]) =>
    run({
      send: createSteps(
        id,
        titles.map((title) => ({ title })),
      ),
      done: 'Broken down. Just the first step is a good start.',
    }),
  start: ({ id }: Task, title: string) =>
    run({
      send: createSteps(id, [{ title, estimateMinutes: FIRST_STEP_MINUTES }]),
      done: 'That’s a start. The step is with your suggestions.',
    }),
});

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
  ...createStepActions(run),
  add: (details: TaskDetails) =>
    run({
      send: (findId) =>
        client.api.tasks.$post({ json: { ...details, id: findId({ task: details }) } }),
      done: 'Added to your tasks.',
    }),
});
