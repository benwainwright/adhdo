import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { TaskExtras } from './TaskExtras.tsx';
import type { TaskFormProperties } from './TaskForm.tsx';
import { useTaskForm } from './useTaskForm.ts';

export function TaskDetailsForm({ start, save, ...frame }: TaskFormProperties) {
  const { values, setValue, ...form } = useTaskForm({ start, save });
  return (
    <FormFrame {...frame} {...form}>
      <TitleField value={values.title} setValue={setValue} />
      <TaskExtras values={values} setValue={setValue} />
    </FormFrame>
  );
}
