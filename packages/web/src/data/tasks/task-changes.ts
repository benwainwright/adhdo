import { countDeferrals, type Task, type TaskChange } from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

export function describeDone({ status }: Task, change: TaskChange) {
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
      return status === 'waiting'
        ? 'No rush. It’ll come up again in a couple of weeks.'
        : 'Good to know. It’s back among your suggestions.';
    }
    case 'defer': {
      return change.until === null
        ? 'Back in your tasks.'
        : `No problem. It’ll be back on ${formatDay(change.until)}.`;
    }
  }
}

export function findReverse({ status, deferredUntil }: Task): TaskChange {
  if (status === 'completed') {
    return { kind: 'complete' };
  }
  if (status === 'archived') {
    return { kind: 'archive' };
  }
  if (status === 'waiting') {
    return { kind: 'wait' };
  }
  return deferredUntil === null ? { kind: 'reopen' } : { kind: 'defer', until: deferredUntil };
}

export function updateTask(task: Task, change: TaskChange): Task[] {
  if (change.kind === 'complete' || change.kind === 'archive') {
    return [];
  }
  const considered = {
    ...task,
    timesDeferred: countDeferrals(task, change),
    consideredAt: new Date().toISOString(),
  };
  if (change.kind === 'keep') {
    return [considered];
  }
  const deferredUntil = change.kind === 'defer' ? change.until : null;
  const status = change.kind === 'wait' ? 'waiting' : 'available';
  return [{ ...considered, status, deferredUntil }];
}
