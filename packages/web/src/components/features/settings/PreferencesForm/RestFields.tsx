import { WeekdayChecks } from '#src/components/domain/calendar/WeekdayChecks.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import styles from './PreferencesForm.module.css';

export function RestFields({ values: { restDays }, setValue }: PreferenceFieldsProperties) {
  return (
    <fieldset className={styles['days']}>
      <legend>Nothing will be suggested on these days, apart from real deadlines.</legend>
      <WeekdayChecks
        days={restDays}
        onChange={(days) => {
          setValue({ restDays: days });
        }}
      />
    </fieldset>
  );
}
