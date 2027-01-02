import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { TaskFrame } from '#src/components/domain/tasks/TaskCard/TaskFrame.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SuggestionControls } from './today-actions.ts';

interface TaskSuggestionProperties extends SuggestionControls {
  readonly task: Task;
  readonly needsStart: boolean;
}

export function TaskSuggestion({ task, needsStart, ...controls }: TaskSuggestionProperties) {
  const { about, today, actions, skip, keepPlace } = controls;
  const card = useTaskCard(task, actions.tasks);
  const { title } = task;
  const finish = () => {
    keepPlace();
    card.finish();
  };
  const start = {
    label: 'Add a first step',
    isExpanded: card.panel === 'start',
    onPress: card.switchTo('start'),
  };
  const other = [...(needsStart ? [start] : []), { label: 'Show another', onPress: skip }];
  const choices = (
    <ButtonRow look="quiet" name={`Instead of ${title}`} subject={title} actions={other} />
  );
  return <TaskFrame {...{ task, today, card, finish, choices }}>{about}</TaskFrame>;
}
