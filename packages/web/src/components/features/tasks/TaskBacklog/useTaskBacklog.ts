import { findLocalDate, type Clock, type Task, type TaskDetails } from '@starter/core';
import { useState } from 'react';

const isWaiting = ({ status }: Task) => status === 'waiting';

function groupTasks(tasks: readonly Task[], today: string) {
  const isResting = ({ deferredUntil }: Task) => deferredUntil !== null && deferredUntil > today;
  return [
    {
      name: 'Ready when you are',
      tasks: tasks.filter((task) => !isWaiting(task) && !isResting(task)),
    },
    { name: 'Waiting on someone', tasks: tasks.filter((task) => isWaiting(task)) },
    { name: 'Resting', tasks: tasks.filter((task) => isResting(task)) },
  ].filter((group) => group.tasks.length > 0);
}

interface TaskBacklogOptions {
  readonly tasks: readonly Task[];
  readonly clock: Clock;
  readonly add: (details: TaskDetails) => Promise<'saved' | 'failed'>;
}

export function useTaskBacklog({ tasks, clock, add }: TaskBacklogOptions) {
  const [isAdding, setIsAdding] = useState(false);
  const makeSwitch = (isOpen: boolean) => () => {
    setIsAdding(isOpen);
  };
  return {
    groups: groupTasks(tasks, findLocalDate(clock.now, clock.timeZone)),
    isAdding,
    open: makeSwitch(true),
    leave: makeSwitch(false),
    save: async (details: TaskDetails) => {
      if ((await add(details)) === 'saved') {
        setIsAdding(false);
      }
    },
  };
}
