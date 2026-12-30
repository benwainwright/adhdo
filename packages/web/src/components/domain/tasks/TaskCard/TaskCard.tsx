import type { Clock, Task } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { TaskButtons } from './TaskButtons.tsx';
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
    const { save, leave } = card;
    return (
      <Card name={title}>
        <TaskForm name={`Edit ${title}`} saveLabel="Save" start={task} save={save} close={leave} />
      </Card>
    );
  }
  return (
    <Card name={title}>
      <h3>{title}</h3>
      {task.dueDate !== null && <strong>{describeDeadline(task, clock)}</strong>}
      {parent && <p>{`A step towards “${parent.title}”`}</p>}
      <p>{card.projectText}</p>
      <p>{describeTask(task, clock)}</p>
      {notes !== '' && <p>{notes}</p>}
      <TaskButtons task={task} clock={clock} card={card} />
    </Card>
  );
}
