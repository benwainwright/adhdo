import type { Task, TaskChange } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskMoreProperties {
  readonly task: Task;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskMore({ task, card: { run, switchTo } }: TaskMoreProperties) {
  const makeAction = (label: string, change: TaskChange): Action => ({
    label,
    onPress: () => {
      run(change);
    },
  });
  const isWaiting = task.status === 'waiting';
  const isResting = isWaiting || task.deferredUntil !== null;
  const actions = [
    { label: 'Edit', onPress: switchTo('edit') },
    { label: 'Break it down', onPress: switchTo('split') },
    ...(isResting ? [makeAction('Bring back now', { kind: 'reopen' })] : []),
    ...(isWaiting ? [] : [makeAction('Waiting on someone', { kind: 'wait' })]),
    makeAction('Let it go', { kind: 'archive' }),
  ];
  const { title } = task;
  return <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={actions} />;
}
