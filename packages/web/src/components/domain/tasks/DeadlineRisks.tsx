import { findDeadlineRisks, type Clock, type Task } from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { TaskCard } from './TaskCard/TaskCard.tsx';
import type { TaskActions } from './TaskCard/useTaskCard.ts';

const FEW = 2;
const NAME = 'Real deadlines';

interface DeadlineRisksProperties {
  readonly tasks: readonly Task[];
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function DeadlineRisks({ tasks, clock, actions }: DeadlineRisksProperties) {
  const risks = findDeadlineRisks(tasks, clock);
  return risks.length === 0 ? null : (
    <Part name={NAME}>
      <ShortList name={NAME} items={risks} limit={FEW}>
        {(task) => <TaskCard task={task} clock={clock} actions={actions} />}
      </ShortList>
    </Part>
  );
}
