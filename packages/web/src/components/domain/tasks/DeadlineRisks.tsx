import {
  findDeadlineRisks,
  findNextStep,
  isWorthStarting,
  type Clock,
  type Task,
} from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describeNeed } from './describe-dependencies.ts';
import { TaskCard } from './TaskCard/TaskCard.tsx';
import type { TaskActions } from './TaskCard/useTaskCard.ts';

const FEW = 2;
const NAME = 'Real deadlines';

interface DeadlineRisksProperties {
  readonly tasks: readonly Task[];
  readonly fullDays?: readonly string[] | undefined;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function DeadlineRisks({ tasks, fullDays, clock, actions }: DeadlineRisksProperties) {
  const risks = findDeadlineRisks({ tasks, fullDays: fullDays ?? [] }, clock);
  return risks.length === 0 ? null : (
    <Part name={NAME}>
      <ShortList name={NAME} items={risks} limit={FEW}>
        {(task) => (
          <TaskCard
            {...{ task, clock, actions }}
            link={describeNeed(task, { tasks, clock })}
            nextStep={findNextStep(task, tasks)}
            needsStart={isWorthStarting(task, tasks)}
          />
        )}
      </ShortList>
    </Part>
  );
}
