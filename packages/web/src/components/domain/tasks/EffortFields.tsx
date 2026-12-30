import { LONGEST_ESTIMATE } from '@starter/core';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import { EFFORT_OPTIONS } from './task-options.ts';

interface EffortFieldsProperties {
  readonly estimate: string;
  readonly effort: string;
  readonly setValue: (changed: { estimate: string } | { effort: string }) => void;
}

export function EffortFields({ estimate, effort, setValue }: EffortFieldsProperties) {
  return (
    <>
      <TextField
        label="Minutes it might take"
        type="number"
        min={1}
        max={LONGEST_ESTIMATE}
        value={estimate}
        onChange={(changed) => {
          setValue({ estimate: changed });
        }}
      />
      <SelectField
        label="Energy it needs"
        options={EFFORT_OPTIONS}
        value={effort}
        onChange={(changed) => {
          setValue({ effort: changed });
        }}
      />
    </>
  );
}
