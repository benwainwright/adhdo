import {
  ProjectList,
  type ProjectListProperties,
} from '#src/components/features/projects/ProjectList/ProjectList.tsx';

export function ProjectsPage(projects: ProjectListProperties) {
  return (
    <main>
      <ProjectList {...projects} />
    </main>
  );
}
