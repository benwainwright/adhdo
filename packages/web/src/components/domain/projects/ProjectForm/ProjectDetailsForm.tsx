import { LONGEST_NOTES } from '@starter/core';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { TextArea } from '#src/components/core/TextArea.tsx';
import { IMPORTANCE_OPTIONS } from '#src/components/domain/tasks/task-options.ts';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import type { ProjectFormProperties } from './ProjectForm.tsx';
import { useProjectForm } from './useProjectForm.ts';

export function ProjectDetailsForm({ start, save, ...frame }: ProjectFormProperties) {
  const { values, setValue, ...form } = useProjectForm({ start, save });
  return (
    <FormFrame isWholePage {...frame} {...form}>
      <TitleField value={values.title} setValue={setValue} />
      <TextArea
        label="What it will look like when it’s done (optional)"
        maxLength={LONGEST_NOTES}
        value={values.outcome}
        onChange={(outcome) => {
          setValue({ outcome });
        }}
      />
      <SelectField
        label="How much it matters"
        options={IMPORTANCE_OPTIONS}
        value={values.importance}
        onChange={(importance) => {
          setValue({ importance });
        }}
      />
    </FormFrame>
  );
}
