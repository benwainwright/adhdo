import type { Option } from '#src/components/core/SelectField.tsx';
import { useKnownProjects } from '#src/data/projects/known-projects.ts';

export function useProjectOptions(chosen: string): readonly Option[] {
  const { projects } = useKnownProjects();
  const offered = projects.filter(
    ({ id, status }) => status === 'active' || status === 'paused' || id === chosen,
  );
  return offered.length === 0
    ? []
    : [
        { value: '', label: 'Not part of a project' },
        ...offered.map(({ id, title }) => ({ value: id, label: title })),
      ];
}
