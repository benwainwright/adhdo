import type { Task } from '@starter/core';
import { DoneButton } from '#src/components/core/DoneButton/DoneButton.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describeEffort } from '#src/components/domain/tasks/describe-task.ts';
import styles from './ProjectList.module.css';

const FEW = 3;

interface ProjectStepsProperties {
  readonly name: string;
  readonly steps: readonly Task[];
  readonly finish: (step: Task) => void;
}

export function ProjectSteps({ name, steps, finish }: ProjectStepsProperties) {
  return steps.length === 0 ? null : (
    <div className={styles['steps']}>
      <ShortList name={name} items={steps} limit={FEW}>
        {(step) => (
          <div className={styles['step']}>
            <DoneButton
              subject={step.title}
              onPress={() => {
                finish(step);
              }}
            />
            <div className={styles['text']}>
              <p>{step.title}</p>
              <Meta items={[describeEffort(step)]} />
            </div>
          </div>
        )}
      </ShortList>
    </div>
  );
}
