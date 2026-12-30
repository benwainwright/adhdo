import { TextField } from '#src/components/core/TextField.tsx';
import type { TaskFormValues } from './task-form-values.ts';
import styles from './TaskForm.module.css';

export interface TaskFieldsProperties {
  readonly values: TaskFormValues;
  readonly setValue: (changed: Partial<TaskFormValues>) => void;
}

export function DeadlineFields({ values, setValue }: TaskFieldsProperties) {
  return (
    <fieldset className={styles['group']}>
      <legend>Real deadline</legend>
      <p className={styles['hint']}>Only if something actually happens when it passes.</p>
      <div className={styles['pair']}>
        <TextField
          label="Deadline date"
          type="date"
          value={values.dueDate}
          onChange={(dueDate) => {
            setValue({ dueDate });
          }}
        />
        <TextField
          label="Deadline time"
          type="time"
          value={values.dueTime}
          onChange={(dueTime) => {
            setValue({ dueTime });
          }}
        />
      </div>
    </fieldset>
  );
}

export function HopeFields({ values, setValue }: TaskFieldsProperties) {
  return (
    <fieldset className={styles['group']}>
      <legend>When you’d like to do it</legend>
      <p className={styles['hint']}>A hope, not a deadline. Nothing happens if it passes.</p>
      <div className={styles['pair']}>
        <TextField
          label="From"
          type="date"
          value={values.hopedFrom}
          onChange={(hopedFrom) => {
            setValue({ hopedFrom });
          }}
        />
        <TextField
          label="Until"
          type="date"
          value={values.hopedUntil}
          onChange={(hopedUntil) => {
            setValue({ hopedUntil });
          }}
        />
      </div>
    </fieldset>
  );
}
