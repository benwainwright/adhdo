import { findDeadlineRisks, type Clock, type Task } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import styles from './Today.module.css';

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
    <section aria-label={NAME} className={styles['part']}>
      <h2>{NAME}</h2>
      <ShortList name={NAME} items={risks} limit={FEW}>
        {(task) => <TaskCard task={task} clock={clock} actions={actions} />}
      </ShortList>
    </section>
  );
}
