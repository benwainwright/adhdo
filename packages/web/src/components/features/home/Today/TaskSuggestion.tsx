import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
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
  const choices = [
    { label: 'Do later', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    { label: 'Break into steps', isExpanded: panel === 'split', onPress: switchTo('split') },
    { label: 'Show another', onPress: skip },
  ];
  const below = (
    <>
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={card.delay} />}
      {panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
    </>
  );
  return (
    <Card name={title} finish={finish} below={below}>
      {about}
    </Card>
  );
}
