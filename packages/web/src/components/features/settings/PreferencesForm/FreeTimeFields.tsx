import { SelectField } from '#src/components/core/SelectField.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import { TIMES } from './preference-options.ts';
import styles from './PreferencesForm.module.css';

function StartFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <>
      <SelectField
        label="Weekdays from"
        options={TIMES}
        value={values.eveningFrom}
        onChange={(eveningFrom) => {
          setValue({ eveningFrom });
        }}
      />
      <SelectField
        label="Weekends from"
        options={TIMES}
        value={values.weekendFrom}
        onChange={(weekendFrom) => {
          setValue({ weekendFrom });
        }}
      />
    </>
  );
}

export function FreeTimeFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <>
      <p>With a calendar connected, only the gaps between these times count as free.</p>
      <div className={styles['pair']}>
        <StartFields values={values} setValue={setValue} />
        <SelectField
          label="Every day until"
          options={TIMES}
          value={values.freeUntil}
          onChange={(freeUntil) => {
            setValue({ freeUntil });
          }}
        />
      </div>
    </>
  );
}
