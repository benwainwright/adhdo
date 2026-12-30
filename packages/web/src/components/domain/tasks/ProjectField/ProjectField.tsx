import { SelectField } from '#src/components/core/SelectField.tsx';
import { useProjectOptions } from './useProjectOptions.ts';

interface ProjectFieldProperties {
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function ProjectField({ value, onChange }: ProjectFieldProperties) {
  const options = useProjectOptions(value);
  return options.length === 0 ? null : (
    <SelectField label="Project" options={options} value={value} onChange={onChange} />
  );
}
