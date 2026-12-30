import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { TaskPanel } from '#src/components/domain/tasks/TaskCard/TaskPanel.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface PutOffTaskProperties {
  readonly task: Task;
  readonly today: string;
  readonly actions: SecondLookActions;
}

export function PutOffTask({ task, today, actions }: PutOffTaskProperties) {
  const card = useTaskCard(task, actions.tasks);
  const { panel, run, switchTo } = card;
  const { title } = task;
  const makeRun = (kind: 'keep' | 'wait' | 'archive') => () => {
    run({ kind });
  };
  const reasons = [
    { label: 'Too big', isExpanded: panel === 'split', onPress: switchTo('split') },
    { label: 'Not sure how to start', isExpanded: panel === 'start', onPress: switchTo('start') },
    { label: 'Waiting on someone', onPress: makeRun('wait') },
    { label: 'Wrong time', isExpanded: panel === 'defer', onPress: switchTo('defer') },
  ];
  const choices = [
    { label: 'Keep it', onPress: makeRun('keep') },
    { ...DELETE, onPress: makeRun('archive') },
  ];
  return (
    <>
      <ButtonRow look="quiet" name={`In the way of ${title}`} subject={title} actions={reasons} />
      <TaskPanel task={task} today={today} card={card} />
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
    </>
  );
}
