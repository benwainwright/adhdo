import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { TaskFrame } from '#src/components/domain/tasks/TaskCard/TaskFrame.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { TodayActions } from './today-actions.ts';

interface TooBigProperties {
  readonly task: Task;
  readonly today: string;
  readonly actions: TodayActions;
}

export function TooBig({ task, today, actions }: TooBigProperties) {
  const card = useTaskCard(task, actions.tasks);
  const { title } = task;
  const isExpanded = card.panel === 'split';
  const shown = [{ label: 'Break into steps', isExpanded, onPress: card.switchTo('split') }];
  const choices = (
    <ButtonRow look="quiet" name={`Instead of ${title}`} subject={title} actions={shown} />
  );
  return (
    <TaskFrame {...{ task, today, card, shown, choices }}>
      <p>{`If you like, “${title}” could become something smaller.`}</p>
    </TaskFrame>
  );
}
