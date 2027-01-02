import type { Task } from '@starter/core';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { listTaskActions } from '#src/components/domain/tasks/TaskCard/list-task-actions.ts';
import { TaskEdit } from '#src/components/domain/tasks/TaskCard/TaskEdit.tsx';
import { TaskPanel } from '#src/components/domain/tasks/TaskCard/TaskPanel.tsx';
import {
  useTaskCard,
  type TaskActions,
} from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { EntryRow } from './EntryRow.tsx';
import type { Entry } from './list-entries.ts';

interface PlannedTaskProperties {
  readonly task: Task;
  readonly entry: Entry;
  readonly today: string;
  readonly actions: TaskActions;
}

export function PlannedTask({ task, entry, today, actions }: PlannedTaskProperties) {
  const card = useTaskCard(task, actions);
  if (card.panel === 'edit') {
    return <TaskEdit task={task} card={card} />;
  }
  const panel =
    card.panel === 'none' ? undefined : <TaskPanel task={task} today={today} card={card} />;
  return (
    <ActionMenu subject={task.title} actions={listTaskActions({ task, today, card })}>
      {(more) => (
        <EntryRow entry={entry} finish={card.finish} below={panel}>
          {more}
        </EntryRow>
      )}
    </ActionMenu>
  );
}
