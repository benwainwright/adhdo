import { LONGEST_TITLE } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import { useFirstStepForm, type FirstStepFormOptions } from './useFirstStepForm.ts';

interface FirstStepFormProperties extends FirstStepFormOptions {
  readonly title: string;
  readonly close: () => void;
}

export function FirstStepForm({ title, save, close }: FirstStepFormProperties) {
  const { values, setValue, ...form } = useFirstStepForm({ save });
  return (
    <FormFrame name={`First step for ${title}`} saveLabel="Save step" close={close} {...form}>
      <TextField
        required
        label="What’s a 10-minute first step?"
        maxLength={LONGEST_TITLE}
        value={values.title}
        onChange={(next) => {
          setValue({ title: next });
        }}
      />
    </FormFrame>
  );
}
