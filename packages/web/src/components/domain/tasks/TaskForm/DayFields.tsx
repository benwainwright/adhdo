import { SelectField } from '#src/components/core/SelectField.tsx';
import { WeekdayChecks } from '#src/components/domain/calendar/WeekdayChecks.tsx';
import { CHOSEN_DAYS, DAY_OPTIONS } from '#src/components/domain/tasks/day-choices.ts';
import styles from './TaskForm.module.css';
import type { TaskFieldsProperties } from './TaskTiming.tsx';

export function DayFields({ values, setValue }: TaskFieldsProperties) {
  return (
    <fieldset className={styles['group']}>
      <legend>Days that suit it</legend>
      <p className={styles['hint']}>
        It won’t be suggested on other days, unless a real deadline is close.
      </p>
      <SelectField
        label="Suggest it on"
        options={DAY_OPTIONS}
        value={values.dayChoice}
        onChange={(dayChoice) => {
          setValue({ dayChoice });
        }}
      />
      {values.dayChoice === CHOSEN_DAYS && (
        <div className={styles['days']}>
          <WeekdayChecks
            days={values.chosenDays}
            onChange={(chosenDays) => {
              setValue({ chosenDays });
            }}
          />
        </div>
      )}
    </fieldset>
  );
}
