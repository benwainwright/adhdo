import { LONGEST_NOTES } from '@starter/core';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextArea } from '#src/components/core/TextArea.tsx';
import { EffortFields } from '#src/components/domain/tasks/EffortFields.tsx';
import { ProjectField } from '#src/components/domain/tasks/ProjectField/ProjectField.tsx';
import { IMPORTANCE_OPTIONS } from '#src/components/domain/tasks/task-options.ts';
import { DayFields } from './DayFields.tsx';
import { DependencyFields, type DependencyFieldsProperties } from './DependencyFields.tsx';
import styles from './TaskForm.module.css';
import { DeadlineFields, HopeFields } from './TaskTiming.tsx';

export function TaskExtras({ values, setValue, ...known }: DependencyFieldsProperties) {
  const makeSetter = (name: 'notes' | 'projectId' | 'importance') => (value: string) => {
    setValue({ [name]: value });
  };
  return (
    <div className={styles['more']}>
      <TextArea
        label="Notes"
        maxLength={LONGEST_NOTES}
        value={values.notes}
        onChange={makeSetter('notes')}
      />
      <ProjectField value={values.projectId} onChange={makeSetter('projectId')} />
      <div className={styles['pair']}>
        <EffortFields estimate={values.estimate} effort={values.effort} setValue={setValue} />
        <SelectField
          label="How much it matters"
          options={IMPORTANCE_OPTIONS}
          value={values.importance}
          onChange={makeSetter('importance')}
        />
      </div>
      <DeadlineFields values={values} setValue={setValue} />
      <HopeFields values={values} setValue={setValue} />
      <DayFields values={values} setValue={setValue} />
      <DependencyFields {...known} values={values} setValue={setValue} />
    </div>
  );
}
