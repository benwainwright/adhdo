import { findLocalDate, type Clock, type Task, type TaskDetails } from '@starter/core';
import { useKnownProjects } from '#src/data/projects/known-projects.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { useAdding } from '#src/hooks/useAdding.ts';

const READY = 'Ready when you are';
const WAITING = 'Waiting on someone';
const RESTING = 'Resting';
const PAUSED = 'In a paused project';

interface TaskBacklogOptions {
  readonly tasks: readonly Task[];
  readonly clock: Clock;
  readonly add: (details: TaskDetails) => Promise<Outcome>;
}

export function useTaskBacklog({ tasks, clock, add }: TaskBacklogOptions) {
  const { findProject } = useKnownProjects();
  const today = findLocalDate(clock.now, clock.timeZone);

  const findGroup = ({ projectId, status, deferredUntil }: Task) => {
    if (findProject(projectId)?.status === 'paused') {
      return PAUSED;
    }
    if (status === 'waiting') {
      return WAITING;
    }
    return deferredUntil !== null && deferredUntil > today ? RESTING : READY;
  };

  const groups = [READY, WAITING, RESTING, PAUSED]
    .map((name) => ({ name, tasks: tasks.filter((task) => findGroup(task) === name) }))
    .filter((group) => group.tasks.length > 0);

  const findParent = ({ parentId }: Task) => tasks.find(({ id }) => id === parentId);

  return { groups, findParent, ...useAdding(add) };
}
