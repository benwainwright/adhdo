import type { Task, TaskDetails } from '@starter/core';
import {
  DetailsFrame,
  type DetailsSource,
} from '#src/components/domain/navigation/DetailsFrame.tsx';
import { TaskDetailsForm } from '#src/components/domain/tasks/TaskForm/TaskDetailsForm.tsx';

interface TaskPageProperties extends DetailsSource<Partial<Task>> {
  readonly saveLabel: string;
  readonly save: (details: TaskDetails) => Promise<unknown>;
  readonly tasks: readonly Task[];
}

export function TaskPage({ saveLabel, save, tasks, ...source }: TaskPageProperties) {
  const form = { name: source.heading, close: source.close, saveLabel, save, tasks };
  return (
    <DetailsFrame what="task" source={source}>
      {(start) => <TaskDetailsForm {...form} start={start} />}
    </DetailsFrame>
  );
}
