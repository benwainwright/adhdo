import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { CheckInFields } from './CheckInFields.tsx';
import { DeadlineFields } from './DeadlineFields.tsx';
import { FreeTimeFields } from './FreeTimeFields.tsx';
import { PaceFields } from './PaceFields.tsx';
import { QuietFields } from './QuietFields.tsx';
import { RestFields } from './RestFields.tsx';
import { usePreferencesForm, type PreferencesFormOptions } from './usePreferencesForm.ts';

export interface PreferencesFormProperties extends PreferencesFormOptions {
  readonly notice: NoticeProperties;
}

export function PreferencesForm({ start, save, notice }: PreferencesFormProperties) {
  const { values, setValue, ...form } = usePreferencesForm({ start, save });
  const fields = { values, setValue };
  return (
    <>
      <FormFrame {...form} name="Preferences" saveLabel="Save preferences" close={undefined}>
        <Part name="When to check in">
          <CheckInFields {...fields} />
        </Part>
        <Part name="Deadlines">
          <DeadlineFields {...fields} />
        </Part>
        <Part name="Quiet hours">
          <QuietFields {...fields} />
        </Part>
        <Part name="Days to keep for rest">
          <RestFields {...fields} />
        </Part>
        <Part name="When you’re usually free">
          <FreeTimeFields {...fields} />
        </Part>
        <Part name="Your pace">
          <PaceFields {...fields} />
        </Part>
      </FormFrame>
      <Notice {...notice} />
    </>
  );
}
