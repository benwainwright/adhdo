import { LONGEST_TITLE } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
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
      <TextField
        required
        label="Title"
        maxLength={LONGEST_TITLE}
        value={values.title}
        onChange={(title) => {
          setValue({ title });
        }}
      />
      <details>
        <summary className={styles['summary']}>More details (optional)</summary>
        <TaskExtras values={values} setValue={setValue} />
      </details>
    </FormFrame>
  );
}
