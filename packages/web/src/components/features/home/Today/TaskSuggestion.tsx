import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { QuietCard } from './QuietCard.tsx';
import type { SuggestionControls } from './today-actions.ts';

interface TaskSuggestionProperties extends SuggestionControls {
  readonly task: Task;
}

export function TaskSuggestion({ task, about, today, ...controls }: TaskSuggestionProperties) {
  const { actions, skip, keepPlace } = controls;
  const card = useTaskCard(task, actions.tasks);
  const finish = () => {
    keepPlace();
    card.finish();
  };
  const { panel, switchTo } = card;
  const { title } = task;
  const more = [
    { label: 'Do later', onPress: switchTo('defer') },
    { label: 'Break into steps', onPress: switchTo('split') },
  ];
  const quiet = { title, about, finish, skip, isOpen: panel === 'more' };
  return (
    <QuietCard {...quiet} switchMore={switchTo('more')}>
      {panel === 'more' && (
        <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={more} />
      )}
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={card.delay} />}
      {panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
    </QuietCard>
  );
}
