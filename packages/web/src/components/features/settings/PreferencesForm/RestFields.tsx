import { WEEKDAYS, type Weekday } from '@starter/core';
import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import styles from './PreferencesForm.module.css';

const MONDAY_FIRST = [...WEEKDAYS.slice(1), ...WEEKDAYS.slice(0, 1)];

const nameDay = (day: Weekday) => `${day.charAt(0).toUpperCase()}${day.slice(1)}`;

export function RestFields({ values: { restDays }, setValue }: PreferenceFieldsProperties) {
  const makeSwitch = (day: Weekday) => (isResting: boolean) => {
    setValue({
      restDays: WEEKDAYS.filter((each) => (each === day ? isResting : restDays.includes(each))),
    });
  };
  return (
    <fieldset className={styles['days']}>
      <legend>Nothing will be suggested on these days, apart from real deadlines.</legend>
      {MONDAY_FIRST.map((day) => (
        <CheckField
          key={day}
          label={nameDay(day)}
          isChecked={restDays.includes(day)}
          onChange={makeSwitch(day)}
        />
      ))}
    </fieldset>
  );
}
