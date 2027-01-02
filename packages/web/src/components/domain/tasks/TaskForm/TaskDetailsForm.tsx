import type { Task } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { TaskExtras } from './TaskExtras.tsx';
import type { TaskFormProperties } from './TaskForm.tsx';
import { useTaskForm } from './useTaskForm.ts';

interface TaskDetailsFormProperties extends TaskFormProperties {
  readonly tasks: readonly Task[];
}

export function TaskDetailsForm({ start, save, tasks, ...frame }: TaskDetailsFormProperties) {
  const { values, setValue, ...form } = useTaskForm({ start, save });
  const known = { taskId: start.id ?? '', tasks };
  return (
    <FormFrame isWholePage {...frame} {...form}>
      <TitleField value={values.title} setValue={setValue} />
      <TaskExtras {...known} values={values} setValue={setValue} />
    </FormFrame>
  );
}
