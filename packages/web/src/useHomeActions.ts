import type { NewCheckIn } from '@starter/core';
import { client } from './client.ts';
import { createProjectActions } from './project-actions.ts';
import { createResponsibilityActions } from './responsibility-actions.ts';
import { createTaskActions } from './task-actions.ts';
import { useCommands, type Run } from './useCommands.ts';

export type Answer = Pick<NewCheckIn, 'energy' | 'minutes' | 'on'>;

const createAnswer = (run: Run) => (answer: Answer) => {
  const checkIn = { ...answer, id: crypto.randomUUID(), kind: 'energy' as const };
  return run({
    send: () => client.api['check-ins'].$post({ json: checkIn }),
    done: answer.energy === 'rest' ? 'Enjoy the rest.' : 'Thanks. Here’s what might fit.',
    expect: (cache) => {
      cache.setQueryData(['check-in'], checkIn);
    },
  });
};

export function useHomeActions() {
  const { notice, run } = useCommands();
  return {
    notice,
    actions: {
      tasks: createTaskActions(run),
      projects: createProjectActions(run),
      responsibilities: createResponsibilityActions(run),
      answer: createAnswer(run),
    },
  };
}

export type HomeActions = ReturnType<typeof useHomeActions>['actions'];
