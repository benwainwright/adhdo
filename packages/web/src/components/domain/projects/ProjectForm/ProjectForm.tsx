import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { AdvancedLink } from '#src/components/domain/navigation/AdvancedLink.tsx';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';
import { useProjectForm, type ProjectFormOptions } from './useProjectForm.ts';

export interface ProjectFormProperties extends ProjectFormOptions {
  readonly name: string;
  readonly saveLabel: string;
  readonly close: () => void;
}

export function ProjectForm({ start, save, ...frame }: ProjectFormProperties) {
  const { values, setValue, ...form } = useProjectForm({ start, save });
  const { title } = values;
  return (
    <FormFrame {...frame} {...form}>
      <TitleField value={title} setValue={setValue} />
      <AdvancedLink to={`/projects/${start.id ?? 'new'}`} draft={{ title }} />
    </FormFrame>
  );
}
