import type { Clock, Task } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import styles from './ProjectList.module.css';
import { ProjectStep } from './ProjectStep.tsx';

const FEW = 3;

interface ProjectStepsProperties {
  readonly name: string;
  readonly steps: readonly Task[];
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function ProjectSteps({ name, steps, clock, actions }: ProjectStepsProperties) {
  return steps.length === 0 ? null : (
    <div className={styles['steps']}>
      <ShortList name={name} items={steps} limit={FEW}>
        {(step) => <ProjectStep step={step} clock={clock} actions={actions} />}
      </ShortList>
    </div>
  );
}
