import { LONGEST_INTERVAL } from '@starter/core';
import { TextField } from '#src/components/core/TextField.tsx';
import type { ResponsibilityFormValues } from './responsibility-form-values.ts';

interface IntervalFieldsProperties {
  readonly isNew: boolean;
  readonly values: ResponsibilityFormValues;
  readonly setValue: (changed: Partial<ResponsibilityFormValues>) => void;
}

export function IntervalFields({ isNew, values, setValue }: IntervalFieldsProperties) {
  return (
    <>
      <TextField
        required
        label="Roughly how many days between times"
        type="number"
        min={1}
        max={LONGEST_INTERVAL}
        value={values.interval}
        onChange={(interval) => {
          setValue({ interval });
        }}
      />
      {isNew && (
        <TextField
          label="When you last did it (optional)"
          type="date"
          value={values.lastDoneOn}
          onChange={(lastDoneOn) => {
            setValue({ lastDoneOn });
          }}
        />
      )}
    </>
  );
}
