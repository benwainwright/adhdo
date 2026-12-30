import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface StuckTaskProperties {
  readonly task: Task;
  readonly today: string;
  readonly actions: SecondLookActions;
}

export function StuckTask({ task, today, actions }: StuckTaskProperties) {
  const { panel, run, delay, split, leave, switchTo } = useTaskCard(task, actions.tasks);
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
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
      {panel === 'split' && <SplitForm title={title} save={split} close={leave} />}
    </>
  );
}
