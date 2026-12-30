import type { Task, TaskChange } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';

interface TaskMoreProperties {
  readonly task: Task;
  readonly run: (change: TaskChange) => void;
  readonly edit: () => void;
}

export function TaskMore({ task, run, edit }: TaskMoreProperties) {
  const makeAction = (label: string, change: TaskChange): Action => ({
    label,
    onPress: () => {
      run(change);
    },
  });
  const isWaiting = task.status === 'waiting';
  const isResting = isWaiting || task.deferredUntil !== null;
  const actions = [
    { label: 'Edit', onPress: edit },
    ...(isResting ? [makeAction('Bring back now', { kind: 'reopen' })] : []),
    ...(isWaiting ? [] : [makeAction('Waiting on someone', { kind: 'wait' })]),
    makeAction('Let it go', { kind: 'archive' }),
  ];
  return <ButtonRow name={`More for ${task.title}`} subject={task.title} actions={actions} />;
}
