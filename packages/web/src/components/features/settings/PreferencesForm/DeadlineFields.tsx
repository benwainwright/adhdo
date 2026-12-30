import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import { TIMES } from './preference-options.ts';

export function DeadlineFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <>
      <CheckField
        label="Tell me when a real deadline is close"
        isChecked={values.remindsOfDeadlines}
        onChange={(remindsOfDeadlines) => {
          setValue({ remindsOfDeadlines });
        }}
      />
      <SelectField
        label="Deadline time"
        options={TIMES}
        value={values.deadlineTime}
        onChange={(deadlineTime) => {
          setValue({ deadlineTime });
        }}
      />
      <CheckField
        label="Show what it’s about on the lock screen"
        isChecked={values.showsNames}
        onChange={(showsNames) => {
          setValue({ showsNames });
        }}
      />
    </>
  );
}
