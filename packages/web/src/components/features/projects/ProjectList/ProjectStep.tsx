import { findLocalDate, type Clock, type Task } from '@starter/core';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { DoneButton } from '#src/components/core/DoneButton/DoneButton.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { listTaskActions } from '#src/components/domain/tasks/TaskCard/list-task-actions.ts';
import { TaskPanel } from '#src/components/domain/tasks/TaskCard/TaskPanel.tsx';
import {
  useTaskCard,
  type TaskActions,
} from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import styles from './ProjectList.module.css';

interface ProjectStepProperties {
  readonly step: Task;
  readonly link: string;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function ProjectStep({ step, link, clock, actions }: ProjectStepProperties) {
  const card = useTaskCard(step, actions);
  const { title } = step;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save step', start: step };
    return <TaskForm {...form} save={card.save} close={card.leave} />;
  }
  const today = findLocalDate(clock.now, clock.timeZone);
  return (
    <ActionMenu subject={title} actions={listTaskActions({ task: step, today, card })}>
      {(more) => (
        <div className={styles['step']}>
          <DoneButton subject={title} onPress={card.finish} />
          <div className={styles['text']}>
            <p>{title}</p>
            <Meta mark={describeDeadline(step, clock)} items={[link, describeTask(step, clock)]} />
          </div>
          {more}
          {card.panel !== 'none' && (
            <div className={styles['panel']}>
              <TaskPanel task={step} today={today} card={card} />
            </div>
          )}
        </div>
      )}
    </ActionMenu>
  );
}
