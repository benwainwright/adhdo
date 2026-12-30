import type { Task } from '@starter/core';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { FirstStepForm } from '#src/components/domain/tasks/FirstStepForm/FirstStepForm.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { TaskMore } from './TaskMore.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskPanelProperties {
  readonly task: Task;
  readonly today: string;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskPanel({ task, today, card }: TaskPanelProperties) {
  const { title } = task;
  return (
    <>
      {card.panel === 'defer' && <DeferChoices title={title} today={today} defer={card.delay} />}
      {card.panel === 'more' && <TaskMore task={task} card={card} />}
      {card.panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
      {card.panel === 'start' && (
        <FirstStepForm title={title} save={card.start} close={card.leave} />
      )}
    </>
  );
}
