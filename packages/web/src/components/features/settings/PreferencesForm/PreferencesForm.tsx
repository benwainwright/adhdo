import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { CheckInFields, type PreferenceFieldsProperties } from './CheckInFields.tsx';
import { DeadlineFields } from './DeadlineFields.tsx';
import { FreeTimeFields } from './FreeTimeFields.tsx';
import { PaceFields } from './PaceFields.tsx';
import { QuietFields } from './QuietFields.tsx';
import { RestFields } from './RestFields.tsx';
import { usePreferencesForm, type PreferencesFormOptions } from './usePreferencesForm.ts';

export interface PreferencesFormProperties extends PreferencesFormOptions {
  readonly notice: NoticeProperties;
}

function PreferenceParts(fields: PreferenceFieldsProperties) {
  return (
    <div>
      <Part isFramed name="When to check in">
        <CheckInFields {...fields} />
      </Part>
      <Part isFramed name="Deadlines">
        <DeadlineFields {...fields} />
      </Part>
      <Part isFramed name="Quiet hours">
        <QuietFields {...fields} />
      </Part>
      <Part isFramed name="Days to keep for rest">
        <RestFields {...fields} />
      </Part>
      <Part isFramed name="When you’re usually free">
        <FreeTimeFields {...fields} />
      </Part>
      <Part isFramed name="Your pace">
        <PaceFields {...fields} />
      </Part>
    </div>
  );
}

const FORM = { name: 'Preferences', saveLabel: 'Save preferences', close: undefined };

export function PreferencesForm({ start, save, notice }: PreferencesFormProperties) {
  const { values, setValue, ...form } = usePreferencesForm({ start, save });
  return (
    <>
      <FormFrame isWholePage {...FORM} {...form}>
        <PreferenceParts values={values} setValue={setValue} />
      </FormFrame>
      <Notice {...notice} />
    </>
  );
}
