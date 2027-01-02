import type { Task } from '@starter/core';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { listDependencyRows, updateDependency } from './dependency-rows.ts';
import styles from './TaskForm.module.css';
import type { TaskFieldsProperties } from './TaskTiming.tsx';

export interface DependencyFieldsProperties extends TaskFieldsProperties {
  readonly taskId: string;
  readonly tasks: readonly Task[];
}

export function DependencyFields({ values, setValue, ...known }: DependencyFieldsProperties) {
  const { dependsOn } = values;
  return (
    <fieldset className={styles['group']}>
      <legend>What has to be done first</legend>
      <p className={styles['hint']}>It stays out of the way until these are done.</p>
      {listDependencyRows({ ...known, dependsOn }).map(({ value, label, options }) => (
        <SelectField
          key={label}
          label={label}
          options={options}
          value={value}
          onChange={(to) => {
            setValue({ dependsOn: updateDependency(dependsOn, { from: value, to }) });
          }}
        />
      ))}
    </fieldset>
  );
}
