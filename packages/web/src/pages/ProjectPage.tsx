import type { Project, ProjectDetails } from '@starter/core';
import {
  DetailsFrame,
  type DetailsSource,
} from '#src/components/domain/navigation/DetailsFrame.tsx';
import { ProjectDetailsForm } from '#src/components/domain/projects/ProjectForm/ProjectDetailsForm.tsx';

interface ProjectPageProperties extends DetailsSource<Partial<Project>> {
  readonly saveLabel: string;
  readonly save: (details: ProjectDetails) => Promise<unknown>;
}

export function ProjectPage({ saveLabel, save, ...source }: ProjectPageProperties) {
  const form = { name: source.heading, close: source.close, saveLabel, save };
  return (
    <DetailsFrame what="project" source={source}>
      {(start) => <ProjectDetailsForm {...form} start={start} />}
    </DetailsFrame>
  );
}
