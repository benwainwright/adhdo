import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import styles from './PreferencesForm.module.css';

function QuietTimes({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <div className={styles['pair']}>
      <TextField
        required
        label="Quiet from"
        type="time"
        value={values.quietFrom}
        onChange={(quietFrom) => {
          setValue({ quietFrom });
        }}
      />
      <TextField
        required
        label="Quiet until"
        type="time"
        value={values.quietUntil}
        onChange={(quietUntil) => {
          setValue({ quietUntil });
        }}
      />
    </div>
  );
}

export function QuietFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <>
      <p>Reminders wait until these end. A check-in that’s hours late by then is skipped.</p>
      <QuietTimes values={values} setValue={setValue} />
      <CheckField
        label="Let deadlines through during quiet hours"
        isChecked={values.deadlinesIgnoreQuiet}
        onChange={(deadlinesIgnoreQuiet) => {
          setValue({ deadlinesIgnoreQuiet });
        }}
      />
    </>
  );
}
