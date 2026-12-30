import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { TaskExtras } from './TaskExtras.tsx';
import styles from './TaskForm.module.css';
import { useTaskForm, type TaskFormOptions } from './useTaskForm.ts';

interface TaskFormProperties extends TaskFormOptions {
  readonly name: string;
  readonly saveLabel: string;
  readonly close: () => void;
}

export function TaskForm({ start, save, ...frame }: TaskFormProperties) {
  const { values, setValue, ...form } = useTaskForm({ start, save });
  return (
    <FormFrame {...frame} {...form}>
      <TitleField value={values.title} setValue={setValue} />
      <details>
        <summary className={styles['summary']}>More details (optional)</summary>
        <TaskExtras values={values} setValue={setValue} />
      </details>
    </FormFrame>
  );
}
