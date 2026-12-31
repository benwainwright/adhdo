import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import type { PreferenceFieldsProperties } from './CheckInFields.tsx';
import { ABSENCES, EVENINGS_OFF, PROJECT_LIMITS } from './preference-options.ts';

function EveningsField({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <SelectField
      label="Evenings to keep free each week"
      options={EVENINGS_OFF}
      value={values.eveningsOff}
      onChange={(eveningsOff) => {
        setValue({ eveningsOff });
      }}
    />
  );
}

export function PaceFields({ values, setValue }: PreferenceFieldsProperties) {
  return (
    <>
      <EveningsField values={values} setValue={setValue} />
      <SelectField
        label="Active projects that feel like enough"
        options={PROJECT_LIMITS}
        value={values.activeProjects}
        onChange={(activeProjects) => {
          setValue({ activeProjects });
        }}
      />
      <SelectField
        label="Offer a fresh start after I’ve been away for"
        options={ABSENCES}
        value={values.daysAway}
        onChange={(daysAway) => {
          setValue({ daysAway });
        }}
      />
      <CheckField
        label="Invite me back when I’ve been away, twice at most"
        isChecked={values.remindsWhenAway}
        onChange={(remindsWhenAway) => {
          setValue({ remindsWhenAway });
        }}
      />
    </>
  );
}
