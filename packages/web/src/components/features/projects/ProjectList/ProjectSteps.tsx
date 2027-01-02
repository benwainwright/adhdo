import type { Clock } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import styles from './ProjectList.module.css';
import { ProjectStep } from './ProjectStep.tsx';
import type { useProjectCard } from './useProjectCard.ts';

interface ProjectStepsProperties {
  readonly name: string;
  readonly card: ReturnType<typeof useProjectCard>;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function ProjectSteps({ name, card, ...shared }: ProjectStepsProperties) {
  const { steps, limit, describeStep } = card;
  return steps.length === 0 ? null : (
    <div className={styles['steps']}>
      <ShortList name={name} items={steps} limit={limit}>
        {(step) => <ProjectStep {...shared} step={step} link={describeStep(step)} />}
      </ShortList>
    </div>
  );
}
