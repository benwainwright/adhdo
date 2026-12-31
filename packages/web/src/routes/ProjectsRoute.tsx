import { useProjectActions } from '#src/data/projects/useProjectActions.ts';
import { useProjects } from '#src/data/projects/useProjects.ts';
import { usePreferences } from '#src/data/settings/usePreferences.ts';
import { useTasks } from '#src/data/tasks/useTasks.ts';
import { toLoadablePair } from '#src/data/toLoadable.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { ProjectsPage } from '#src/pages/ProjectsPage.tsx';

export function ProjectsRoute() {
  const projects = useProjects();
  const tasks = useTasks();
  const { choices } = usePreferences();
  return (
    <ProjectsPage
      {...useProjectActions()}
      clock={useClock()}
      mostActive={choices.activeProjects}
      state={toLoadablePair(projects.state, tasks.state)}
      retry={() => {
        projects.retry();
        tasks.retry();
      }}
    />
  );
}
