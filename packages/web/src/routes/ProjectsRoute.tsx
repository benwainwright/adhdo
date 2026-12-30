import { ProjectsPage } from '#src/pages/ProjectsPage.tsx';
import { toLoadablePair } from '#src/toLoadable.ts';
import { useProjectActions } from '#src/useProjectActions.ts';
import { useProjects } from '#src/useProjects.ts';
import { useTasks } from '#src/useTasks.ts';

export function ProjectsRoute() {
  const projects = useProjects();
  const tasks = useTasks();
  return (
    <ProjectsPage
      {...useProjectActions()}
      state={toLoadablePair(projects.state, tasks.state)}
      retry={() => {
        projects.retry();
        tasks.retry();
      }}
    />
  );
}
