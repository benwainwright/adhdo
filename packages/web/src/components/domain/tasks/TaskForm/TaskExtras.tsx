import { LONGEST_NOTES } from '@starter/core';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextArea } from '#src/components/core/TextArea.tsx';
import { EffortFields } from '#src/components/domain/tasks/EffortFields.tsx';
import { IMPORTANCE_OPTIONS } from '#src/components/domain/tasks/task-options.ts';
import styles from './TaskForm.module.css';
import { DeadlineFields, HopeFields, type TaskFieldsProperties } from './TaskTiming.tsx';

export function TaskExtras({ values, setValue }: TaskFieldsProperties) {
  return (
    <div className={styles['more']}>
      <TextArea
        label="Notes"
        maxLength={LONGEST_NOTES}
        value={values.notes}
        onChange={(notes) => {
          setValue({ notes });
        }}
      />
      <div className={styles['pair']}>
        <EffortFields estimate={values.estimate} effort={values.effort} setValue={setValue} />
        <SelectField
          label="How much it matters"
          options={IMPORTANCE_OPTIONS}
          value={values.importance}
          onChange={(importance) => {
            setValue({ importance });
          }}
        />
      </div>
      <DeadlineFields values={values} setValue={setValue} />
      <HopeFields values={values} setValue={setValue} />
    </div>
  );
}
