import { LONGEST_KEY_NAME } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import { ACCESS_CHOICES } from './describe-key.ts';
import { useKeyForm, type KeyDetails } from './useKeyForm.ts';

interface KeyFormProperties {
  readonly create: (details: KeyDetails) => Promise<unknown>;
}

export function KeyForm({ create }: KeyFormProperties) {
  const { values, setValue, ...form } = useKeyForm(create);
  return (
    <FormFrame {...form} name="New key" saveLabel="Create a key" close={undefined}>
      <TextField
        label="What’s it for?"
        maxLength={LONGEST_KEY_NAME}
        value={values.name}
        onChange={(name) => {
          setValue({ name });
        }}
      />
      <SelectField
        label="What can it do?"
        options={ACCESS_CHOICES}
        value={values.access}
        onChange={(access) => {
          setValue({ access });
        }}
      />
    </FormFrame>
  );
}
