import { LONGEST_NOTES } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextArea } from '#src/components/core/TextArea.tsx';
import { MODE_OPTIONS } from './mode-options.ts';
import { PlannerChoices } from './PlannerChoices.tsx';
import { usePlanner, type PlannerOptions } from './usePlanner.ts';

interface PlannerProperties extends PlannerOptions {
  readonly close: (() => void) | undefined;
}

export function Planner({ close, ...options }: PlannerProperties) {
  const planner = usePlanner(options);
  const { mode, switchMode, reflection, setReflection, isSaving, submit } = planner;
  const form = { name: 'Plan the week', saveLabel: 'Save this plan', problem: '' };
  return (
    <FormFrame {...form} isSaving={isSaving} submit={submit} close={close}>
      <SelectField
        label="How would you like this week to feel?"
        options={MODE_OPTIONS}
        value={mode}
        onChange={switchMode}
      />
      <PlannerChoices planner={planner} />
      <TextArea
        label="Anything worth remembering about last week? (optional)"
        maxLength={LONGEST_NOTES}
        value={reflection}
        onChange={setReflection}
      />
    </FormFrame>
  );
}
