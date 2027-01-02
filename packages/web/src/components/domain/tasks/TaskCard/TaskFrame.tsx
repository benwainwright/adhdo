import type { Task } from '@starter/core';
import type { ReactNode } from 'react';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { listTaskActions } from './list-task-actions.ts';
import { TaskEdit } from './TaskEdit.tsx';
import { TaskPanel } from './TaskPanel.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskFrameProperties {
  readonly task: Task;
  readonly today: string;
  readonly card: ReturnType<typeof useTaskCard>;
  readonly finish?: () => void;
  readonly shown?: readonly Action[];
  readonly choices?: ReactNode;
  readonly children: ReactNode;
}

export function TaskFrame({ task, today, card, choices, ...details }: TaskFrameProperties) {
  const { finish = card.finish, shown, children } = details;
  const { title } = task;
  if (card.panel === 'edit') {
    return (
      <Card name={title}>
        <TaskEdit task={task} card={card} />
      </Card>
    );
  }
  const below = (
    <>
      {choices}
      <TaskPanel task={task} today={today} card={card} />
    </>
  );
  return (
    <ActionMenu subject={title} actions={listTaskActions({ task, today, card, shown })}>
      {(more) => (
        <Card name={title} finish={finish} aside={more} below={below}>
          {children}
        </Card>
      )}
    </ActionMenu>
  );
}
