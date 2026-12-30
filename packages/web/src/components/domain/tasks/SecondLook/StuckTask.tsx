import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { TaskPanel } from '#src/components/domain/tasks/TaskCard/TaskPanel.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface StuckTaskProperties {
  readonly task: Task;
  readonly today: string;
  readonly actions: SecondLookActions;
}

export function StuckTask({ task, today, actions }: StuckTaskProperties) {
  const card = useTaskCard(task, actions.tasks);
  const { panel, run, switchTo } = card;
  const { title } = task;
  const makeRun = (kind: 'keep' | 'archive') => () => {
    run({ kind });
  };
  const choices = [
    { label: 'Keep it', onPress: makeRun('keep') },
    { label: 'Break into steps', isExpanded: panel === 'split', onPress: switchTo('split') },
    { label: 'Do later', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    { ...DELETE, onPress: makeRun('archive') },
  ];
  return (
    <>
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
      <TaskPanel task={task} today={today} card={card} />
    </>
  );
}
