import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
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
  return (
    <ShortList name={name} items={steps} limit={FEW}>
      {(step) => (
        <div className={styles['step']}>
          <p>{[step.title, describeEffort(step)].filter(Boolean).join(' · ')}</p>
          <ButtonRow
            name={`Actions for ${step.title}`}
            subject={step.title}
            actions={[
              {
                label: 'Done',
                onPress: () => {
                  finish(step);
                },
              },
            ]}
          />
        </div>
      )}
    </ShortList>
  );
}
