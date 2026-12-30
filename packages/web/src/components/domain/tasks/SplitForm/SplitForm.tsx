import { LONGEST_NOTES } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { TextArea } from '#src/components/core/TextArea.tsx';
import { useSplitForm, type SplitFormOptions } from './useSplitForm.ts';

interface SplitFormProperties extends SplitFormOptions {
  readonly title: string;
  readonly close: () => void;
}

export function SplitForm({ title, save, close }: SplitFormProperties) {
  const { values, setValue, ...form } = useSplitForm({ save });
  return (
    <FormFrame name={`Break down ${title}`} saveLabel="Save steps" close={close} {...form}>
      <TextArea
        label="Small steps, one on each line"
        maxLength={LONGEST_NOTES}
        value={values.text}
        onChange={(text) => {
          setValue({ text });
        }}
      />
    </FormFrame>
  );
}
