import type { Task } from '@starter/core';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskEditProperties {
  readonly task: Task;
  readonly card: Pick<ReturnType<typeof useTaskCard>, 'save' | 'leave'>;
}

export function TaskEdit({ task, card }: TaskEditProperties) {
  const form = { name: `Edit ${task.title}`, saveLabel: 'Save', start: task };
  return <TaskForm {...form} save={card.save} close={card.leave} />;
}
