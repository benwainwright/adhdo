import type { Task } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { FirstStepForm } from '#src/components/domain/tasks/FirstStepForm/FirstStepForm.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { TaskDefer } from '#src/components/domain/tasks/TaskDefer/TaskDefer.tsx';
import { TaskScore } from '#src/components/domain/tasks/TaskScore/TaskScore.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskPanelProperties {
  readonly task: Task;
  readonly today: string;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskPanel({ task, today, card }: TaskPanelProperties) {
  const { title } = task;
  const { panel, leave } = card;
  return (
    <>
      {panel === 'defer' && (
        <TaskDefer task={task} today={today} delay={card.delay} close={leave} />
      )}
      {panel === 'score' && (
        <>
          <TaskScore task={task} />
          <div>
            <Button look="bare" label="Close" onPress={leave} />
          </div>
        </>
      )}
      {panel === 'split' && <SplitForm title={title} save={card.split} close={leave} />}
      {panel === 'start' && <FirstStepForm title={title} save={card.start} close={leave} />}
    </>
  );
}
