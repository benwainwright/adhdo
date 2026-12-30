import {
  ProjectList,
  type ProjectListProperties,
} from '#src/components/features/projects/ProjectList/ProjectList.tsx';

export function ProjectsPage(projects: ProjectListProperties) {
  return (
    <main>
      <h1>Projects</h1>
      <ProjectList {...projects} />
    </main>
  );
}
