import { SelectField } from '#src/components/core/SelectField.tsx';
import { DAYS, TIMES } from './preference-options.ts';
import styles from './PreferencesForm.module.css';
import type { PreferencesFormValues } from './preferences-form-values.ts';

export interface PreferenceFieldsProperties {
  readonly values: PreferencesFormValues;
  readonly setValue: (changed: Partial<PreferencesFormValues>) => void;
}

function WeeklyFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <div className={styles['pair']}>
      <SelectField
        label="Look at the week ahead on"
        options={DAYS}
        value={values.weeklyDay}
        onChange={(weeklyDay) => {
          setValue({ weeklyDay });
        }}
      />
      <SelectField
        label="Week ahead time"
        options={TIMES}
        value={values.weeklyTime}
        onChange={(weeklyTime) => {
          setValue({ weeklyTime });
        }}
      />
    </div>
  );
}

function MidweekFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <div className={styles['pair']}>
      <SelectField
        label="Check in during the week on"
        options={DAYS}
        value={values.firstMidweekDay}
        onChange={(firstMidweekDay) => {
          setValue({ firstMidweekDay });
        }}
      />
      <SelectField
        label="And again on"
        options={DAYS}
        value={values.secondMidweekDay}
        onChange={(secondMidweekDay) => {
          setValue({ secondMidweekDay });
        }}
      />
      <SelectField
        label="Midweek check-in time"
        options={TIMES}
        value={values.midweekTime}
        onChange={(midweekTime) => {
          setValue({ midweekTime });
        }}
      />
    </div>
  );
}

function InboxFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <div className={styles['pair']}>
      <SelectField
        label="Look back and sort the inbox on"
        options={DAYS}
        value={values.inboxDay}
        onChange={(inboxDay) => {
          setValue({ inboxDay });
        }}
      />
      <SelectField
        label="Look back time"
        options={TIMES}
        value={values.inboxTime}
        onChange={(inboxTime) => {
          setValue({ inboxTime });
        }}
      />
    </div>
  );
}

export function CheckInFields(properties: PreferenceFieldsProperties) {
  return (
    <>
      <WeeklyFields {...properties} />
      <MidweekFields {...properties} />
      <InboxFields {...properties} />
    </>
  );
}
