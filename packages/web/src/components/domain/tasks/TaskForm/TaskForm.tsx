import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { AdvancedLink } from '#src/components/domain/navigation/AdvancedLink.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { useTaskForm, type TaskFormOptions } from './useTaskForm.ts';

export interface TaskFormProperties extends TaskFormOptions {
  readonly name: string;
  readonly saveLabel: string;
  readonly close: () => void;
}

export function TaskForm({ start, save, ...frame }: TaskFormProperties) {
  const { values, setValue, ...form } = useTaskForm({ start, save });
  const { id = 'new', projectId = null } = start;
  const { title } = values;
  const draft = id === 'new' ? { title, projectId } : { title };
  return (
    <FormFrame {...frame} {...form}>
      <TitleField value={title} setValue={setValue} />
      <AdvancedLink to={`/tasks/${id}`} draft={draft} />
    </FormFrame>
  );
}
