import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SuggestionControls } from './today-actions.ts';

interface TaskSuggestionProperties extends SuggestionControls {
  readonly task: Task;
}

export function TaskSuggestion({ task, today, actions, skip }: TaskSuggestionProperties) {
  const { panel, run, split, leave, switchTo } = useTaskCard(task, actions.tasks);
  const { title } = task;
  const finish = () => {
    run({ kind: 'complete' });
  };
  const delay = (until: string) => {
    run({ kind: 'defer', until });
  };
  const choices = [
    { label: 'Done', onPress: finish },
    { label: 'Something else', onPress: skip },
    { label: 'Not now', onPress: switchTo('defer') },
    { label: 'Break it down', onPress: switchTo('split') },
  ];
  return (
    <>
      <ButtonRow name={`Actions for ${title}`} subject={title} actions={choices} />
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
      {panel === 'split' && <SplitForm title={title} save={split} close={leave} />}
    </>
  );
}
