import type { Task, TaskChange } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useTaskCard } from './useTaskCard.ts';

export interface TaskMoreProperties {
  readonly task: Task;
  readonly today: string;
  readonly card: ReturnType<typeof useTaskCard>;
  readonly shown?: readonly Action[] | undefined;
}

function listActions({ task, today, card: { run, switchTo } }: TaskMoreProperties): Action[] {
  const makeRun = (change: TaskChange) => () => {
    run(change);
  };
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
  ];
}

export function TaskMore({ shown, ...options }: TaskMoreProperties) {
  const { title } = options.task;
  const taken = new Set(shown?.map(({ label }) => label));
  const actions = listActions(options).filter(({ label }) => !taken.has(label));
  return <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={actions} />;
}
