import type { Clock, Task } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { TaskButtons } from './TaskButtons.tsx';
import { TaskPanel } from './TaskPanel.tsx';
import { useTaskCard, type TaskActions } from './useTaskCard.ts';

export interface TaskCardProperties {
  readonly task: Task;
  readonly parent?: Task | undefined;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function TaskCard({ task, parent, clock, actions }: TaskCardProperties) {
  const card = useTaskCard(task, actions);
  const { title, notes } = task;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: task };
    return (
      <Card name={title}>
        <TaskForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  const goal = parent ? `A step towards “${parent.title}”` : '';
  const items = [goal, card.projectText, describeTask(task, clock)];
  const buttons = <TaskButtons title={title} card={card} />;
  const panel = <TaskPanel task={task} clock={clock} card={card} />;
  return (
    <Card name={title} finish={card.finish} aside={buttons} below={panel}>
      <h3>{title}</h3>
      <Meta mark={describeDeadline(task, clock)} items={items} />
      {notes !== '' && <p>{notes}</p>}
    </Card>
  );
}
