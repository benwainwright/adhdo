import type { Task, TaskChange } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskActionOptions {
  readonly task: Task;
  readonly today: string;
  readonly card: Pick<ReturnType<typeof useTaskCard>, 'run' | 'switchTo'>;
  readonly shown?: readonly Action[] | undefined;
}

export function listTaskActions({ task, today, card, shown = [] }: TaskActionOptions): Action[] {
  const { run, switchTo } = card;
  const makeRun = (change: TaskChange) => () => {
    run(change);
  };
  const taken = new Set(shown.map(({ label }) => label));
  const isWaiting = task.status === 'waiting';
  const isResting = isWaiting || (task.deferredUntil !== null && task.deferredUntil > today);
  return [
    { label: 'Edit', onPress: switchTo('edit') },
    { label: 'Do later', onPress: switchTo('defer') },
    { label: 'Break into steps', onPress: switchTo('split') },
    ...(isResting ? [{ label: 'Bring back now', onPress: makeRun({ kind: 'reopen' }) }] : []),
    ...(isWaiting ? [] : [{ label: 'Waiting on someone', onPress: makeRun({ kind: 'wait' }) }]),
    { label: 'Priority score', onPress: switchTo('score') },
    { ...DELETE, onPress: makeRun({ kind: 'archive' }) },
  ].filter(({ label }) => !taken.has(label));
}
