import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { EffortFields } from '#src/components/domain/tasks/EffortFields.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { IntervalFields } from './IntervalFields.tsx';
import { useResponsibilityForm, type ResponsibilityFormOptions } from './useResponsibilityForm.ts';

interface ResponsibilityFormProperties extends ResponsibilityFormOptions {
  readonly name: string;
  readonly saveLabel: string;
  readonly close: () => void;
}

export function ResponsibilityForm({ start, save, ...frame }: ResponsibilityFormProperties) {
  const { values, setValue, ...form } = useResponsibilityForm({ start, save });
  return (
    <FormFrame {...frame} {...form}>
      <TitleField value={values.title} setValue={setValue} />
      <IntervalFields isNew={start.id === undefined} values={values} setValue={setValue} />
      <EffortFields estimate={values.estimate} effort={values.effort} setValue={setValue} />
    </FormFrame>
  );
}
