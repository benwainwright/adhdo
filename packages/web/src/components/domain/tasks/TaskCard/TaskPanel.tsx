import { findLocalDate, type Clock, type Task } from '@starter/core';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { TaskMore } from './TaskMore.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskPanelProperties {
  readonly task: Task;
  readonly clock: Clock;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskPanel({ task, clock, card }: TaskPanelProperties) {
  const { title } = task;
  const today = findLocalDate(clock.now, clock.timeZone);
  return (
    <>
      {card.panel === 'defer' && <DeferChoices title={title} today={today} defer={card.delay} />}
      {card.panel === 'more' && <TaskMore task={task} card={card} />}
      {card.panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
    </>
  );
}
