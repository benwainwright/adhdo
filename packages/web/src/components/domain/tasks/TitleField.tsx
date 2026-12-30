import { LONGEST_TITLE } from '@starter/core';
import { TextField } from '#src/components/core/TextField.tsx';

interface TitleFieldProperties {
  readonly value: string;
  readonly setValue: (changed: { readonly title: string }) => void;
}

export function TitleField({ value, setValue }: TitleFieldProperties) {
  return (
    <TextField
      required
      label="Title"
      maxLength={LONGEST_TITLE}
      value={value}
      onChange={(title) => {
        setValue({ title });
      }}
    />
  );
}
