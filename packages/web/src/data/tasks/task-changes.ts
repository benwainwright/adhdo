import {
  countDeferrals,
  findObstacle,
  type Obstacle,
  type Task,
  type TaskChange,
} from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

const KEPT = 'Good to know. It’s back among your suggestions.';

const LEARNED = new Map<Obstacle, string>([
  ['tiring', 'Good to know. It’ll come up when you have more energy.'],
  ['no-time', 'Good to know. It’ll come up when you have a good while free.'],
  ['dreaded', 'That’s common. It’ll come up on its own, when you have some energy for it.'],
]);

function describeKept({ status }: Task, obstacle: Obstacle | null) {
  if (status === 'waiting') {
    return 'No rush. It’ll come up again in a couple of weeks.';
  }
  return (obstacle === null ? undefined : LEARNED.get(obstacle)) ?? KEPT;
}

export function describeDone(task: Task, change: TaskChange) {
  switch (change.kind) {
    case 'complete': {
      return 'Done. Nice one.';
    }
    case 'archive': {
      return 'Deleted. It’s with your finished tasks if you want it back.';
    }
    case 'wait': {
      return 'Marked as waiting on someone.';
    }
    case 'reopen': {
      return 'Back in your tasks.';
    }
    case 'keep': {
      return describeKept(task, change.obstacle ?? null);
    }
    case 'defer': {
      return change.until === null
        ? 'Back in your tasks.'
        : `No problem. It’ll be back on ${formatDay(change.until)}.`;
    }
  }
}

export function findReverse(task: Task, change: TaskChange): TaskChange {
  const { status, deferredUntil, obstacle } = task;
  if (status === 'completed') {
    return { kind: 'complete' };
  }
  if (status === 'archived') {
    return { kind: 'archive' };
  }
  if (status === 'waiting') {
    return { kind: 'wait' };
  }
  const forget = 'obstacle' in change && { obstacle };
  return deferredUntil === null
    ? { kind: 'reopen', ...forget }
    : { kind: 'defer', until: deferredUntil, ...forget };
}

export function updateTask(task: Task, change: TaskChange): Task[] {
  if (change.kind === 'complete' || change.kind === 'archive') {
    return [];
  }
  const considered = {
    ...task,
    timesDeferred: countDeferrals(task, change),
    obstacle: findObstacle(task.obstacle, change),
    consideredAt: new Date().toISOString(),
  };
  if (change.kind === 'keep') {
    return [considered];
  }
  const deferredUntil = change.kind === 'defer' ? change.until : null;
  const status = change.kind === 'wait' ? 'waiting' : 'available';
  return [{ ...considered, status, deferredUntil }];
}
