import type { Task, TaskChange } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskMoreProperties {
  readonly task: Task;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskMore({ task, card: { run, switchTo } }: TaskMoreProperties) {
  const makeRun = (change: TaskChange) => () => {
    run(change);
  };
  const isWaiting = task.status === 'waiting';
  const isResting = isWaiting || task.deferredUntil !== null;
  const actions: Action[] = [
    { label: 'Edit', onPress: switchTo('edit') },
    { label: 'Do later', onPress: switchTo('defer') },
    { label: 'Break into steps', onPress: switchTo('split') },
    ...(isResting ? [{ label: 'Bring back now', onPress: makeRun({ kind: 'reopen' }) }] : []),
    ...(isWaiting ? [] : [{ label: 'Waiting on someone', onPress: makeRun({ kind: 'wait' }) }]),
    { label: 'Priority score', onPress: switchTo('score') },
    { ...DELETE, onPress: makeRun({ kind: 'archive' }) },
  ];
  const { title } = task;
  return <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={actions} />;
}
